import subprocess
import tempfile
import shutil
import os
import time
import platform
import re
from services.compiler_manager import CompilerManager

class CodeSandbox:
    def __init__(self):
        self.compiler_manager = CompilerManager()
        self.timeout = 5  # 5 second timeout
    
    def execute_c(self, code: str, input_data: str = None) -> dict:
        """Execute C code safely in a sandbox."""
        temp_dir = None
        try:
            # Create temporary directory
            temp_dir = tempfile.mkdtemp(prefix='coding_tutor_c_')
            code_file = os.path.join(temp_dir, 'program.c')
            exe_file = os.path.join(temp_dir, 'program.exe')
            
            # Write code to file
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(code)
            
            # Compile
            gcc_path = self.compiler_manager.get_gcc_path()
            compile_result = subprocess.run(
                [gcc_path, code_file, '-o', exe_file],
                capture_output=True,
                text=True,
                timeout=10,
                cwd=temp_dir
            )
            
            if compile_result.returncode != 0:
                return {
                    'output': '',
                    'error': compile_result.stderr,
                    'success': False,
                    'execution_time': 0.0
                }
            
            # Run executable
            start_time = time.time()
            run_result = subprocess.run(
                [exe_file],
                capture_output=True,
                text=True,
                input=input_data if input_data else None,
                timeout=self.timeout,
                cwd=temp_dir
            )
            execution_time = time.time() - start_time
            
            return {
                'output': run_result.stdout,
                'error': run_result.stderr,
                'success': run_result.returncode == 0,
                'execution_time': execution_time
            }
            
        except subprocess.TimeoutExpired:
            return {
                'output': '',
                'error': f'Execution timed out after {self.timeout} seconds',
                'success': False,
                'execution_time': self.timeout
            }
        except FileNotFoundError:
            return {
                'output': '',
                'error': 'Compiler not found. Please ensure GCC is installed.',
                'success': False,
                'execution_time': 0.0
            }
        except Exception as e:
            return {
                'output': '',
                'error': f'Error: {str(e)}',
                'success': False,
                'execution_time': 0.0
            }
        finally:
            # Cleanup
            if temp_dir and os.path.exists(temp_dir):
                try:
                    shutil.rmtree(temp_dir, ignore_errors=True)
                except Exception:
                    pass
    
    def execute_cpp(self, code: str, input_data: str = None) -> dict:
        """Execute C++ code safely in a sandbox."""
        temp_dir = None
        try:
            temp_dir = tempfile.mkdtemp(prefix='coding_tutor_cpp_')
            code_file = os.path.join(temp_dir, 'program.cpp')
            exe_file = os.path.join(temp_dir, 'program.exe')
            
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(code)
            
            gpp_path = self.compiler_manager.get_gpp_path()
            compile_result = subprocess.run(
                [gpp_path, code_file, '-o', exe_file],
                capture_output=True,
                text=True,
                timeout=10,
                cwd=temp_dir
            )
            
            if compile_result.returncode != 0:
                return {
                    'output': '',
                    'error': compile_result.stderr,
                    'success': False,
                    'execution_time': 0.0
                }
            
            start_time = time.time()
            run_result = subprocess.run(
                [exe_file],
                capture_output=True,
                text=True,
                input=input_data if input_data else None,
                timeout=self.timeout,
                cwd=temp_dir
            )
            execution_time = time.time() - start_time
            
            return {
                'output': run_result.stdout,
                'error': run_result.stderr,
                'success': run_result.returncode == 0,
                'execution_time': execution_time
            }
            
        except subprocess.TimeoutExpired:
            return {
                'output': '',
                'error': f'Execution timed out after {self.timeout} seconds',
                'success': False,
                'execution_time': self.timeout
            }
        except FileNotFoundError:
            return {
                'output': '',
                'error': 'Compiler not found. Please ensure G++ is installed.',
                'success': False,
                'execution_time': 0.0
            }
        except Exception as e:
            return {
                'output': '',
                'error': f'Error: {str(e)}',
                'success': False,
                'execution_time': 0.0
            }
        finally:
            if temp_dir and os.path.exists(temp_dir):
                try:
                    shutil.rmtree(temp_dir, ignore_errors=True)
                except Exception:
                    pass
    
    def execute_python(self, code: str, input_data: str = None) -> dict:
        """Execute Python code safely in a sandbox."""
        temp_dir = None
        try:
            temp_dir = tempfile.mkdtemp(prefix='coding_tutor_python_')
            code_file = os.path.join(temp_dir, 'program.py')
            
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(code)
            
            python_path = self.compiler_manager.get_python_path()
            start_time = time.time()
            run_result = subprocess.run(
                [python_path, code_file],
                capture_output=True,
                text=True,
                input=input_data if input_data else None,
                timeout=self.timeout,
                cwd=temp_dir
            )
            execution_time = time.time() - start_time
            
            return {
                'output': run_result.stdout,
                'error': run_result.stderr,
                'success': run_result.returncode == 0,
                'execution_time': execution_time
            }
            
        except subprocess.TimeoutExpired:
            return {
                'output': '',
                'error': f'Execution timed out after {self.timeout} seconds',
                'success': False,
                'execution_time': self.timeout
            }
        except FileNotFoundError:
            return {
                'output': '',
                'error': 'Python interpreter not found.',
                'success': False,
                'execution_time': 0.0
            }
        except Exception as e:
            return {
                'output': '',
                'error': f'Error: {str(e)}',
                'success': False,
                'execution_time': 0.0
            }
        finally:
            if temp_dir and os.path.exists(temp_dir):
                try:
                    shutil.rmtree(temp_dir, ignore_errors=True)
                except Exception:
                    pass
    
    def execute_java(self, code: str, input_data: str = None) -> dict:
        """Execute Java code safely in a sandbox."""
        temp_dir = None
        try:
            temp_dir = tempfile.mkdtemp(prefix='coding_tutor_java_')
            
            # Extract class name from code (simple heuristic - look for public class)
            class_match = re.search(r'public\s+class\s+(\w+)', code)
            class_name = 'Program'  # default
            if class_match:
                class_name = class_match.group(1)
            
            code_file = os.path.join(temp_dir, f'{class_name}.java')
            
            # If code doesn't have a class declaration, wrap it
            if 'public class' not in code and 'class' not in code:
                code = f'public class {class_name} {{\n    public static void main(String[] args) {{\n        {code}\n    }}\n}}'
                code_file = os.path.join(temp_dir, f'{class_name}.java')
            
            with open(code_file, 'w', encoding='utf-8') as f:
                f.write(code)
            
            javac_path = self.compiler_manager.get_java_path()
            compile_result = subprocess.run(
                [javac_path, code_file],
                capture_output=True,
                text=True,
                timeout=10,
                cwd=temp_dir
            )
            
            if compile_result.returncode != 0:
                return {
                    'output': '',
                    'error': compile_result.stderr,
                    'success': False,
                    'execution_time': 0.0
                }
            
            java_path = self.compiler_manager.get_java_runtime_path()
            start_time = time.time()
            run_result = subprocess.run(
                [java_path, '-cp', temp_dir, class_name],
                capture_output=True,
                text=True,
                input=input_data if input_data else None,
                timeout=self.timeout,
                cwd=temp_dir
            )
            execution_time = time.time() - start_time
            
            return {
                'output': run_result.stdout,
                'error': run_result.stderr,
                'success': run_result.returncode == 0,
                'execution_time': execution_time
            }
            
        except subprocess.TimeoutExpired:
            return {
                'output': '',
                'error': f'Execution timed out after {self.timeout} seconds',
                'success': False,
                'execution_time': self.timeout
            }
        except FileNotFoundError:
            return {
                'output': '',
                'error': 'Java compiler or runtime not found.',
                'success': False,
                'execution_time': 0.0
            }
        except Exception as e:
            return {
                'output': '',
                'error': f'Error: {str(e)}',
                'success': False,
                'execution_time': 0.0
            }
        finally:
            if temp_dir and os.path.exists(temp_dir):
                try:
                    shutil.rmtree(temp_dir, ignore_errors=True)
                except Exception:
                    pass
    
    def execute(self, code: str, language: str, input_data: str = None) -> dict:
        """Execute code based on language."""
        language_map = {
            'c': self.execute_c,
            'cpp': self.execute_cpp,
            'python': self.execute_python,
            'java': self.execute_java
        }
        
        executor = language_map.get(language.lower())
        if not executor:
            return {
                'output': '',
                'error': f'Unsupported language: {language}',
                'success': False,
                'execution_time': 0.0
            }
        
        return executor(code, input_data)

