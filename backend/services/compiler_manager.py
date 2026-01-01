import os
import platform

class CompilerManager:
    def __init__(self):
        self.base_path = self._get_base_path()
    
    def _get_base_path(self):
        """Determine the base path for compilers based on environment."""
        if hasattr(os, 'getenv') and os.getenv('RESOURCES_PATH'):
            return os.getenv('RESOURCES_PATH')
        # Fallback to relative path
        script_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        return os.path.join(script_dir, 'compilers')
    
    def get_gcc_path(self):
        """Get path to GCC compiler."""
        if platform.system() == 'Windows':
            gcc_path = os.path.join(self.base_path, 'mingw', 'bin', 'gcc.exe')
            if os.path.exists(gcc_path):
                return gcc_path
        # Fallback to system GCC
        return 'gcc'
    
    def get_gpp_path(self):
        """Get path to G++ compiler."""
        if platform.system() == 'Windows':
            gpp_path = os.path.join(self.base_path, 'mingw', 'bin', 'g++.exe')
            if os.path.exists(gpp_path):
                return gpp_path
        # Fallback to system G++
        return 'g++'
    
    def get_python_path(self):
        """Get path to Python interpreter."""
        if platform.system() == 'Windows':
            python_path = os.path.join(self.base_path, 'python', 'python.exe')
            if os.path.exists(python_path):
                return python_path
        # Fallback to system Python
        return 'python3' if platform.system() != 'Windows' else 'python'
    
    def get_java_path(self):
        """Get path to Java compiler."""
        if platform.system() == 'Windows':
            javac_path = os.path.join(self.base_path, 'jdk', 'bin', 'javac.exe')
            if os.path.exists(javac_path):
                return javac_path
        # Fallback to system javac
        return 'javac'
    
    def get_java_runtime_path(self):
        """Get path to Java runtime."""
        if platform.system() == 'Windows':
            java_path = os.path.join(self.base_path, 'jdk', 'bin', 'java.exe')
            if os.path.exists(java_path):
                return java_path
        # Fallback to system java
        return 'java'


