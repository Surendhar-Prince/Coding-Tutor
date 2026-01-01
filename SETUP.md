# Setup Guide

## Initial Setup

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Install Python dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   cd ..
   ```

3. **Add Application Icon:**
   - Place a PNG icon file at `public/icon.png` (recommended: 256x256px)
   - For development, you can use any placeholder PNG file

## Development Workflow

### Option 1: Run React and FastAPI separately (Recommended for development)

1. **Terminal 1 - Start FastAPI backend:**
   ```bash
   cd backend
   python -m uvicorn main:app --reload
   ```
   Backend will run on `http://localhost:8000`

2. **Terminal 2 - Start React frontend:**
   ```bash
   npm start
   ```
   Frontend will run on `http://localhost:3000`

3. Open `http://localhost:3000` in your browser

### Option 2: Run with Electron (Integrated)

1. **Build React app first:**
   ```bash
   npm run build
   ```

2. **Run Electron:**
   ```bash
   npm run electron
   ```

   Or set environment variable for development mode:
   ```bash
   $env:ELECTRON_IS_DEV="1"  # Windows PowerShell
   export ELECTRON_IS_DEV=1  # Linux/Mac
   npm run electron
   ```

## Testing

### Test Code Execution

1. Select a language (C, C++, Python, or Java)
2. Write a simple program, e.g.:
   - **C**: `#include <stdio.h>\nint main() { printf("Hello, World!"); return 0; }`
   - **Python**: `print("Hello, World!")`
   - **Java**: `public class Program { public static void main(String[] args) { System.out.println("Hello, World!"); } }`
3. Click "Run Code"
4. Check the output panel for results

### Test Hint System

1. Write code with an intentional error
2. Click "Run Code" to see the error
3. Click "Get Hint" to receive guidance

### Test File Operations

1. Write some code
2. Click "Save" to save the file
3. Click "Open" to load a previously saved file

## Building for Production

### Windows
```bash
npm run build:win
```
Installer will be in the `dist` directory.

### macOS
```bash
npm run build:mac
```
DMG file will be in the `dist` directory.

### Linux
```bash
npm run build:linux
```
AppImage will be in the `dist` directory.

## Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed
- Check that all dependencies are installed: `pip install -r backend/requirements.txt`
- Verify port 8000 is not in use

### React app won't start
- Ensure Node.js 16+ is installed
- Delete `node_modules` and run `npm install` again
- Check that port 3000 is not in use

### Code execution fails
- **C/C++**: Ensure GCC/G++ is installed or bundled MinGW is in `compilers/mingw/`
- **Python**: Ensure Python 3 is installed or bundled Python is in `compilers/python/`
- **Java**: Ensure JDK is installed or bundled JDK is in `compilers/jdk/`

### File operations don't work
- File operations only work in Electron (not in browser development mode)
- Ensure Electron is running: `npm run electron`

## Notes

- For production builds, compilers should be placed in the `compilers/` directory
- The application is designed to work offline - no internet connection required
- All code execution is sandboxed with timeouts and cleanup


