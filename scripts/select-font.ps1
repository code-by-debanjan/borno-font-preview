param(
  [Parameter(Mandatory = $true)][string]$Path,
  [Parameter(Mandatory = $true)][int]$AppProcessId
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class BornoPickerMessages {
  [DllImport("user32.dll", CharSet = CharSet.Unicode)]
  public static extern IntPtr SendMessage(IntPtr hwnd, uint msg, IntPtr wparam, string text);
  [DllImport("user32.dll")]
  public static extern bool PostMessage(IntPtr hwnd, uint msg, IntPtr wparam, IntPtr lparam);
}
'@
$automation = [System.Windows.Automation.AutomationElement]
$condition = New-Object System.Windows.Automation.AndCondition(
  (New-Object System.Windows.Automation.PropertyCondition($automation::ProcessIdProperty, $AppProcessId)),
  (New-Object System.Windows.Automation.PropertyCondition($automation::NameProperty, 'Load a font'))
)
$dialog = $null
for ($attempt = 0; $attempt -lt 60; $attempt++) {
  $dialog = $automation::RootElement.FindFirst([System.Windows.Automation.TreeScope]::Children, $condition)
  if ($null -ne $dialog) { break }
  Start-Sleep -Milliseconds 250
}
if ($null -eq $dialog) { throw "Font picker did not appear for process $AppProcessId" }
$editCondition = New-Object System.Windows.Automation.AndCondition(
  (New-Object System.Windows.Automation.PropertyCondition($automation::ClassNameProperty, 'Edit')),
  (New-Object System.Windows.Automation.PropertyCondition($automation::AutomationIdProperty, '1148'))
)
$edit = $dialog.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $editCondition)
if ($null -eq $edit) { throw 'Native picker file-name field was not found' }
[BornoPickerMessages]::SendMessage([IntPtr]$edit.Current.NativeWindowHandle, 0x000C, [IntPtr]::Zero, $Path) | Out-Null
$openCondition = New-Object System.Windows.Automation.AndCondition(
  (New-Object System.Windows.Automation.PropertyCondition($automation::ClassNameProperty, 'Button')),
  (New-Object System.Windows.Automation.PropertyCondition($automation::AutomationIdProperty, '1'))
)
$open = $dialog.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $openCondition)
if ($null -eq $open) { throw 'Native picker Open button was not found' }
if (-not [BornoPickerMessages]::PostMessage([IntPtr]$open.Current.NativeWindowHandle, 0x00F5, [IntPtr]::Zero, [IntPtr]::Zero)) {
  throw 'Could not click native picker Open button'
}
