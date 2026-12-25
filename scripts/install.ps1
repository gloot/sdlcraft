param(
    [string]$Target = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"
$Source = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$factory = Join-Path $Source "factory"

function Add-FactoryBlock([string]$path, [string]$block, $utf8) {
    $start = "<!-- ai-factory:start -->"
    $end = "<!-- ai-factory:end -->"
    $wrapped = $start + "`n" + $block.Trim() + "`n" + $end
    $text = ""
    if (Test-Path $path) { $text = [System.IO.File]::ReadAllText($path, $utf8) }
    $pattern = [regex]::Escape($start) + "[\s\S]*?" + [regex]::Escape($end)
    if ($text -and [regex]::IsMatch($text, $pattern)) {
        $text = [regex]::Replace($text, $pattern, $wrapped)
    } elseif ($text) {
        $text = $text.TrimEnd() + "`r`n`r`n" + $wrapped + "`r`n"
    } else {
        $text = $wrapped + "`r`n"
    }
    $dir = Split-Path $path -Parent
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    [System.IO.File]::WriteAllText($path, $text, $utf8)
}

function Copy-Tree($from, $to) {
    New-Item -ItemType Directory -Force -Path $to | Out-Null
    Copy-Item -Path (Join-Path $from "*") -Destination $to -Recurse -Force
}

if ($Target -ne $Source) {
    Copy-Tree $factory (Join-Path $Target "factory")
    $utf8 = New-Object System.Text.UTF8Encoding $false
    $hot = [System.IO.File]::ReadAllText((Join-Path $factory "HOT.md"), $utf8)
    foreach ($name in @("CLAUDE.md", "AGENTS.md")) {
        Add-FactoryBlock (Join-Path $Target $name) $hot $utf8
    }
    $spec = Join-Path $Target "openspec"
    New-Item -ItemType Directory -Force -Path $spec | Out-Null
    foreach ($name in @("current-track.yaml", "tracks.yaml")) {
        $dest = Join-Path $spec $name
        if (-not (Test-Path $dest)) {
            Copy-Item (Join-Path $Source "openspec\$name") $dest
        }
    }
}

$root = $Target
Copy-Tree (Join-Path $factory "commands") (Join-Path $root ".claude\commands")
Copy-Tree (Join-Path $factory "commands") (Join-Path $root ".cursor\commands")
Copy-Tree (Join-Path $factory "commands") (Join-Path $root ".zcode\commands")
Copy-Tree (Join-Path $factory "commands") (Join-Path $root ".agents\commands")
Copy-Tree (Join-Path $factory "skills") (Join-Path $root ".agents\skills")
Copy-Tree (Join-Path $factory "skills") (Join-Path $root ".claude\skills")
Copy-Tree (Join-Path $factory "skills") (Join-Path $root ".kimi-code\skills")
Copy-Tree (Join-Path $factory "skills") (Join-Path $root ".zcode\skills")
Copy-Tree (Join-Path $factory "agents") (Join-Path $root ".claude\agents")
Copy-Tree (Join-Path $factory "agents") (Join-Path $root ".cursor\agents")
Copy-Tree (Join-Path $factory "agents") (Join-Path $root ".zcode\agents")

Get-ChildItem (Join-Path $factory "commands\*.md") | ForEach-Object {
    $dir = Join-Path $root ".kimi-code\skills\$($_.BaseName)"
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Copy-Item $_.FullName (Join-Path $dir "SKILL.md") -Force
}

New-Item -ItemType Directory -Force -Path (Join-Path $root ".cursor") | Out-Null
Copy-Item (Join-Path $factory "hooks\cursor-hooks.json") (Join-Path $root ".cursor\hooks.json") -Force
Write-Output "installed into $root"
