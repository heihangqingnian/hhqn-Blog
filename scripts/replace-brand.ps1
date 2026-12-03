[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

# 用字符码保存旧品牌词，避免脚本本身被下一次扫描命中。
$latinOld = -join (82, 117, 121, 117 | ForEach-Object { [char]$_ })
$latinOldLower = $latinOld.ToLowerInvariant()
$latinNew = "hhqn"
$chineseOld = -join (24555, 20048, 29483 | ForEach-Object { [char]$_ })
$chineseNew = -join (29980, 26586 | ForEach-Object { [char]$_ })
$replacements = @(
  [pscustomobject]@{ Old = $latinOld; New = $latinNew }
  [pscustomobject]@{ Old = $latinOldLower; New = $latinNew }
  [pscustomobject]@{ Old = $chineseOld; New = $chineseNew }
)

$excludedSegments = @(".git", "node_modules", "dist", ".pnpm-store")
$searchPattern = ($replacements | ForEach-Object { [regex]::Escape($_.Old) }) -join "|"
$rgArguments = @(
  "--files-with-matches",
  "--hidden",
  "--glob", "!.git/**",
  "--glob", "!**/node_modules/**",
  "--glob", "!**/dist/**",
  "--glob", "!.pnpm-store/**",
  $searchPattern,
  "."
)

Push-Location $repoRoot
try {
  $matchedFiles = @(& rg @rgArguments)
  if ($LASTEXITCODE -gt 1) {
    throw "rg 扫描失败，退出码：$LASTEXITCODE"
  }

  $utf8WithoutBom = [System.Text.UTF8Encoding]::new($false, $true)
  $contentChangeCount = 0

  foreach ($relativePath in $matchedFiles) {
    $fullPath = [System.IO.Path]::GetFullPath((Join-Path $repoRoot $relativePath))
    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
    $hasUtf8Bom =
      $bytes.Length -ge 3 -and
      $bytes[0] -eq 0xEF -and
      $bytes[1] -eq 0xBB -and
      $bytes[2] -eq 0xBF
    $offset = if ($hasUtf8Bom) { 3 } else { 0 }

    try {
      $content = $utf8WithoutBom.GetString($bytes, $offset, $bytes.Length - $offset)
    } catch {
      Write-Warning "跳过非 UTF-8 文件：$relativePath"
      continue
    }

    $updatedContent = $content
    foreach ($entry in $replacements) {
      $updatedContent = $updatedContent.Replace($entry.Old, $entry.New)
    }

    if ($updatedContent -ceq $content) {
      continue
    }

    $updatedBytes = $utf8WithoutBom.GetBytes($updatedContent)
    if ($hasUtf8Bom) {
      $outputBytes = [byte[]]::new($updatedBytes.Length + 3)
      $outputBytes[0] = 0xEF
      $outputBytes[1] = 0xBB
      $outputBytes[2] = 0xBF
      [System.Array]::Copy($updatedBytes, 0, $outputBytes, 3, $updatedBytes.Length)
    } else {
      $outputBytes = $updatedBytes
    }

    [System.IO.File]::WriteAllBytes($fullPath, $outputBytes)
    $contentChangeCount++
    Write-Host "已更新内容：$relativePath"
  }

  $pendingDirectories = [System.Collections.Generic.Stack[string]]::new()
  $pendingDirectories.Push($repoRoot)
  $renameCandidates = [System.Collections.Generic.List[System.IO.FileSystemInfo]]::new()

  while ($pendingDirectories.Count -gt 0) {
    $currentDirectory = $pendingDirectories.Pop()
    foreach ($item in Get-ChildItem -LiteralPath $currentDirectory -Force) {
      $isExcludedDirectory = $item.PSIsContainer -and $item.Name -in $excludedSegments
      if ($isExcludedDirectory) {
        continue
      }

      $nameNeedsReplacement =
        $item.Name.Contains($latinOld) -or
        $item.Name.Contains($latinOldLower) -or
        $item.Name.Contains($chineseOld)
      if ($nameNeedsReplacement) {
        $renameCandidates.Add($item)
      }

      $isReparsePoint =
        ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0
      if ($item.PSIsContainer -and -not $isReparsePoint) {
        $pendingDirectories.Push($item.FullName)
      }
    }
  }

  $itemsToRename = $renameCandidates |
    Sort-Object { $_.FullName.Length } -Descending

  $renameCount = 0
  foreach ($item in $itemsToRename) {
    $newName = $item.Name.Replace($latinOld, $latinNew).Replace($latinOldLower, $latinNew).Replace($chineseOld, $chineseNew)
    $destination = Join-Path $item.DirectoryName $newName
    if (Test-Path -LiteralPath $destination) {
      throw "无法重命名，目标已存在：$destination"
    }

    Move-Item -LiteralPath $item.FullName -Destination $destination
    $renameCount++
    Write-Host "已重命名：$($item.Name) -> $newName"
  }

  Write-Host "完成：更新 $contentChangeCount 个文本文件，重命名 $renameCount 个文件或目录。"
} finally {
  Pop-Location
}
