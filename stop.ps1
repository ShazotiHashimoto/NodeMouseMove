# Look for powershell processes running your script
$targetScript = "script.js"  # Name of your Node.js file
$matchingProcesses = Get-CimInstance Win32_Process |
    Where-Object { $_.CommandLine -like "*$targetScript*" -and $_.CommandLine -like "*powershell*" }

if ($matchingProcesses.Count -eq 0) {
    Write-Host "No background process found for $targetScript"
} else {
    foreach ($proc in $matchingProcesses) {
        Write-Host "Stopping process ID $($proc.ProcessId) running: $($proc.CommandLine)"
        Stop-Process -Id $proc.ProcessId -Force
    }
}