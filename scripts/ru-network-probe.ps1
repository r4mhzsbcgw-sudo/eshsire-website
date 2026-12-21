param(
  [Parameter(Mandatory=$true)][string]$NetworkLabel,
  [switch]$RussiaResidentialOrMobile
)
# Run on a consenting tester's device, without VPN. Labels must not contain personal data.
# This does not establish location; the tester must attest their network independently.
$targets=@('https://eshsire.com/ru','https://www.eshsire.com/ru','https://eshsire-website.vercel.app/ru','https://www.eshsire.com/ru/contact','https://www.eshsire.com/ru/spc-flooring')
foreach($url in $targets){
  foreach($version in @('--http1.1','--http2')){
    $result=& curl.exe $version --location --connect-timeout 10 --max-time 35 --silent --show-error --output NUL --write-out '%{json}' $url 2>$null
    $code=$LASTEXITCODE
    if($code -eq 0){
      $m=$result|ConvertFrom-Json
      [pscustomobject]@{network=$NetworkLabel;attestedRussianAccess=[bool]$RussiaResidentialOrMobile;url=$url;protocol=$version;status=$m.http_code;bytes=$m.size_download;dns=$m.time_namelookup;connect=$m.time_connect;tls=$m.time_appconnect;firstByte=$m.time_starttransfer;total=$m.time_total;remoteIp=$m.remote_ip;utc=[DateTime]::UtcNow.ToString('o')}|ConvertTo-Json -Compress
    }else{
      [pscustomobject]@{network=$NetworkLabel;url=$url;protocol=$version;curlExit=$code;status='unverified-failure-or-protocol-unsupported'}|ConvertTo-Json -Compress
    }
  }
}
