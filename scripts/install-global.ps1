$ErrorActionPreference = "Stop"
$Source = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$FactoryRoot = ($Source -replace "\\", "/")
$UserRoot = $env:USERPROFILE
$Utf8 = New-Object System.Text.UTF8Encoding $false

function Write-Utf8($path, $text) {
    $dir = Split-Path $path -Parent
    if ($dir) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    [System.IO.File]::WriteAllText($path, $text.TrimEnd() + "`n", $Utf8)
}

function Set-MarkedBlock($path, $block) {
    $start = "<!-- ai-factory-global:start -->"
    $end = "<!-- ai-factory-global:end -->"
    $wrapped = "$start`n$block`n$end"
    if (Test-Path $path) {
        $text = [System.IO.File]::ReadAllText($path)
        $pattern = "(?s)" + [regex]::Escape($start) + ".*?" + [regex]::Escape($end)
        if ([regex]::IsMatch($text, $pattern)) {
            $text = [regex]::Replace($text, $pattern, $wrapped.Trim())
        } else {
            $text = $text.TrimEnd() + "`n`n" + $wrapped
        }
    } else {
        $text = $wrapped
    }
    Write-Utf8 $path $text
}

function Get-Frontmatter($raw) {
    if ($raw -match "(?s)^---\r?\n(.*?)\r?\n---\r?\n") { return $Matches[1].Trim() }
    return ""
}

function Get-Body($raw) {
    if ($raw -match "(?s)^---\r?\n.*?\r?\n---\r?\n(.*)$") { return $Matches[1].TrimStart() }
    return $raw
}

$Notice = @"
工厂根目录：``$FactoryRoot``

当前项目没有 ``factory/PROTOCOL.md`` 时，将文中 ``factory/`` 解析为 ``$FactoryRoot/factory/``。产物只写在当前项目的 ``openspec/`` 和业务代码里，不要写进工厂仓库。
"@

function Install-CommandFile($file, $destPath) {
    $raw = [System.IO.File]::ReadAllText($file)
    $name = [System.IO.Path]::GetFileNameWithoutExtension($file)
    $front = Get-Frontmatter $raw
    if (-not $front) { $front = "name: $name`ndescription: AI工厂命令" }
    $text = @"
---
$front
---

$Notice

读取并严格执行 ``$FactoryRoot/factory/commands/$name.md``。

用户参数：`$ARGUMENTS
"@
    Write-Utf8 $destPath $text
}

function Install-SkillFile($sourceFile, $destFile) {
    $raw = [System.IO.File]::ReadAllText($sourceFile)
    $front = Get-Frontmatter $raw
    $body = Get-Body $raw
    if ($front) {
        $text = "---`n$front`n---`n`n$Notice`n`n$body"
    } else {
        $text = "$Notice`n`n$body"
    }
    Write-Utf8 $destFile $text
}

Write-Utf8 (Join-Path $UserRoot ".ai-factory\source.txt") $FactoryRoot

$commandDirs = @(
    (Join-Path $UserRoot ".claude\commands"),
    (Join-Path $UserRoot ".cursor\commands"),
    (Join-Path $UserRoot ".zcode\commands"),
    (Join-Path $UserRoot ".agents\commands")
)
Get-ChildItem (Join-Path $Source "factory\commands\*.md") | ForEach-Object {
    foreach ($dir in $commandDirs) {
        Install-CommandFile $_.FullName (Join-Path $dir $_.Name)
    }
    $kimi = Join-Path $UserRoot ".kimi-code\skills\$($_.BaseName)\SKILL.md"
    Install-CommandFile $_.FullName $kimi
}

$skillTargets = @(
    (Join-Path $UserRoot ".claude\skills"),
    (Join-Path $UserRoot ".agents\skills"),
    (Join-Path $UserRoot ".kimi-code\skills"),
    (Join-Path $UserRoot ".zcode\skills")
)
Get-ChildItem (Join-Path $Source "factory\skills") -Directory | ForEach-Object {
    foreach ($root in $skillTargets) {
        $dest = Join-Path $root $_.Name
        if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
        New-Item -ItemType Directory -Force -Path $dest | Out-Null
        Copy-Item (Join-Path $_.FullName "*") $dest -Recurse -Force
        $skill = Join-Path $dest "SKILL.md"
        if (Test-Path $skill) { Install-SkillFile $skill $skill }
    }
}

$agentTargets = @(
    (Join-Path $UserRoot ".claude\agents"),
    (Join-Path $UserRoot ".cursor\agents"),
    (Join-Path $UserRoot ".zcode\agents")
)
Get-ChildItem (Join-Path $Source "factory\agents\*.md") | ForEach-Object {
    foreach ($dir in $agentTargets) {
        Install-SkillFile $_.FullName (Join-Path $dir $_.Name)
    }
}

$Guide = @"
# AI工厂

工厂根目录：``$FactoryRoot``

当前项目没有 ``factory/PROTOCOL.md`` 时，``factory/`` 指 ``$FactoryRoot/factory/``。产物写在当前项目的 ``openspec/``。

命令：``/factory-start`` ``/factory-resume`` ``/factory-status`` ``/factory-gate`` ``/factory-next``。
Kimi Code 使用 ``/skill:factory-start`` 这一组名称。

会话开始时，若当前项目有 ``openspec/current-track.yaml``，按工厂协议续跑。
"@

Set-MarkedBlock (Join-Path $UserRoot ".claude\CLAUDE.md") $Guide
Set-MarkedBlock (Join-Path $UserRoot ".zcode\AGENTS.md") $Guide
Set-MarkedBlock (Join-Path $UserRoot ".codex\AGENTS.md") $Guide

$CursorRule = @"
---
description: AI工厂全局命令与续跑
alwaysApply: true
---

$Guide
"@
Write-Utf8 (Join-Path $UserRoot ".cursor\rules\ai-factory.mdc") $CursorRule

$Plugin = ($FactoryRoot + "/plugins/deepseek-harness/src/index.js")
Write-Utf8 (Join-Path $UserRoot ".ai-factory\cordis.example.yml") "- insert:`n    - id: ai-factory`n      name: $Plugin`n"

Write-Output "global factory commands installed for $FactoryRoot"
Write-Output "Claude/Cursor/ZCode: /factory-start /factory-resume /factory-status /factory-gate /factory-next"
Write-Output "Kimi Code: /skill:factory-start and the same suffixes"
Write-Output "DeepSeek Harness snippet: $UserRoot\.ai-factory\cordis.example.yml"
