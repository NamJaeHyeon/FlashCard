@echo off
echo Calculating total lines of code...
echo (Excluding node_modules, .git, build, dist)
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command "$exts = @('.js', '.jsx', '.ts', '.tsx', '.css', '.html', '.json', '.py', '.java', '.c', '.cpp', '.h', '.cs', '.bat', '.env'); $files = Get-ChildItem -Path '%~dp0..' -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '\\node_modules\\' -and $_.FullName -notmatch '\\\.git\\' -and $_.FullName -notmatch '\\build\\' -and $_.FullName -notmatch '\\dist\\' -and ($exts -contains $_.Extension) }; if ($files -eq $null) { Write-Host 'No code files found.' } else { $totalLines = 0; foreach ($file in $files) { $lines = (Get-Content $file.FullName -ErrorAction SilentlyContinue | Measure-Object -Line).Lines; if ($lines) { $totalLines += $lines } }; Write-Host \"Total lines of code: $totalLines\" }"

echo.
pause
