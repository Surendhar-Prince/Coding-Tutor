import subprocess
import tempfile
import shutil
import os
import threading
import queue
from services.compiler_manager import CompilerManager

class WebSocketExecutionHandler:
    def __init__(self, websocket, code, language):
        self.websocket = websocket
        self.code = code
        self.language = language
        self.compiler_manager = CompilerManager()
        self.process = None
        self.temp_dir = None
        self.output_queue = queue.Queue()
        self.error_queue = queue.Queue()
        self.input_ready = threading.Event()
        
    async def execute(self):
        """Execute code with interactive I/O."""
        try:
            self.temp_dir = tempfile.mkdtemp(prefix='coding_tutor_ws_')
            
            # Compile if needed
            if self.language.lower() in ['c', 'cpp', 'java']:
                compile_result = await self._compile()
                if not compile_result:
                    return
            elif self.language.lower() == 'python':
                # Python doesn't need compilation
                pass
            
            # Run with interactive I/O
            await self._run_interactive()
            
        except Exception as e:
            await self.websocket.send_json({
                "type": "error",
                "content": f"Execution error: {str(e)}"
            })
        finally:
            self._cleanup()
    
    async def _compile(self):
        """Compile code and return True if successful."""
        if self.language.lower() == 'c':
            code_file = os.path.join(self.temp_dir, 'program.c')
            exe_file = os.path.join(self.temp_dir, 'program.exe')
            
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(self.code)
            
            gcc_path = self.compiler_manager.get_gcc_path()
            result = subprocess.run(
                [gcc_path, code_file, '-o', exe_file],
                capture_output=True,
                text=True,
                timeout=10,
                cwd=self.temp_dir
            )
            
            if result.returncode != 0:
                await self.websocket.send_json({
                    "type": "error",
                    "content": result.stderr
                })
                await self.websocket.send_json({
                    "type": "complete",
                    "success": False
                })
                return False
            
            self.executable = exe_file
            return True
            
        # Similar for cpp and java...
        return True
    
    async def _run_interactive(self):
        """Run program with interactive stdin/stdout."""
        import asyncio
        
        if self.language.lower() == 'python':
            python_path = self.compiler_manager.get_python_path()
            code_file = os.path.join(self.temp_dir, 'program.py')
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(self.code)
            self.process = subprocess.Popen(
                [python_path, code_file],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                bufsize=1,
                cwd=self.temp_dir
            )
        else:
            # For compiled languages, run the executable
            self.process = subprocess.Popen(
                [self.executable],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                bufsize=1,
                cwd=self.temp_dir
            )
        
        # Start threads to read stdout and stderr
        stdout_thread = threading.Thread(target=self._read_stdout)
        stderr_thread = threading.Thread(target=self._read_stderr)
        stdout_thread.daemon = True
        stderr_thread.daemon = True
        stdout_thread.start()
        stderr_thread.start()
        
        # Main loop - send output and handle input requests
        while self.process.poll() is None:
            # Check for output
            try:
                output = self.output_queue.get(timeout=0.1)
                if output:
                    await self.websocket.send_json({
                        "type": "output",
                        "content": output
                    })
            except queue.Empty:
                pass
            
            # Check for errors
            try:
                error = self.error_queue.get(timeout=0.1)
                if error:
                    await self.websocket.send_json({
                        "type": "error",
                        "content": error
                    })
            except queue.Empty:
                pass
        
        # Process completed
        await self.websocket.send_json({
            "type": "complete",
            "success": self.process.returncode == 0
        })
    
    def _read_stdout(self):
        """Read stdout in separate thread."""
        if not self.process or not self.process.stdout:
            return
        
        while True:
            line = self.process.stdout.readline()
            if not line:
                break
            self.output_queue.put(line)
    
    def _read_stderr(self):
        """Read stderr in separate thread."""
        if not self.process or not self.process.stderr:
            return
        
        while True:
            line = self.process.stderr.readline()
            if not line:
                break
            self.error_queue.put(line)
    
    async def send_input(self, input_data: str):
        """Send input to running process."""
        if self.process and self.process.stdin:
            try:
                self.process.stdin.write(input_data + '\n')
                self.process.stdin.flush()
            except Exception as e:
                await self.websocket.send_json({
                    "type": "error",
                    "content": f"Error sending input: {str(e)}"
                })
    
    def _cleanup(self):
        """Clean up temporary files and process."""
        if self.process:
            try:
                self.process.terminate()
                self.process.wait(timeout=2)
            except:
                try:
                    self.process.kill()
                except:
                    pass
        
        if self.temp_dir and os.path.exists(self.temp_dir):
            try:
                shutil.rmtree(self.temp_dir, ignore_errors=True)
            except:
                pass

