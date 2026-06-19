<?php
$token = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6ImQwZmU5YWI2NjFlM2UyZTA5ZWI5MDQwODc5Mzg5MTdhMWY3MDgwM2E1OGUzNmRmMDI3MDI3NWU0NmY4ZDAxNzg3YzdjYjEyMGVjOWI4OGZkIn0.eyJhdWQiOiJiYmE3YTU5Ny00ZGM3LTQ4YzMtYjU1NC01MjZhZmUzNTcyYjciLCJqdGkiOiJkMGZlOWFiNjYxZTNlMmUwOWViOTA0MDg3OTM4OTE3YTFmNzA4MDNhNThlMzZkZjAyNzAyNzVlNDZmOGQwMTc4N2M3Y2IxMjBlYzliODhmZCIsImlhdCI6MTc3NDk5Mzg4OCwibmJmIjoxNzc0OTkzODg4LCJleHAiOjE5MzI2ODE2MDAsInN1YiI6Ijg2OTEzNjUiLCJncmFudF90eXBlIjoiIiwiYWNjb3VudF9pZCI6MzA5MTYzMjcsImJhc2VfZG9tYWluIjoia29tbW8uY29tIiwidmVyc2lvbiI6Miwic2NvcGVzIjpbInB1c2hfbm90aWZpY2F0aW9ucyIsImZpbGVzIiwiY3JtIiwiZmlsZXNfZGVsZXRlIiwibm90aWZpY2F0aW9ucyJdLCJoYXNoX3V1aWQiOiJlZjViODA5YS0yNDgzLTQ4MWItYjdhMS0zYmMxZjRmZTk3NjIiLCJhcGlfZG9tYWluIjoiYXBpLWcua29tbW8uY29tIn0.a6a1GJR5qK9HpKXAXjUoW1wIgK-y9uhya6qPOZHT2UsTzEsQxHcbeiLMDqStqjja6xy5gThopBwoMFEzPsAITiLsfRbGtTC7oEeyJxeixKpeNfi2jA4yjKeecDDkry79z1LiCl9Iw9KoQinUjIw8DpooK0LW8v39IhCgBNfyb9tJsTwarsyYuQMZaLWOaAm8lW-uN29kQkHo0jb-oWB7zHoC17IcCNRGrQoCHG_UsjpL9gFDh8xEJuBZpBVD0nv1ZWMo-QZnEpGT0wa05PkI74N5w9KEmy-ZOY4jPGePBvKGHMz8iT9W1TukiMIsodxS8BNPZTs8C9sX69iUwgUOrg';

$parts = explode('.', $token);
$payload = $parts[1];

// Add padding
$payload .= str_repeat('=', 4 - (strlen($payload) % 4));

// Decode Base64URL
$decoded = base64_decode(strtr($payload, '-_', '+/'));
$data = json_decode($decoded, true);

echo "=== VERIFICAÇÃO DE CONFIGURAÇÃO KOMMO ===\n\n";
echo "📌 account_id: " . ($data['account_id'] ?? 'N/A') . "\n";
echo "🌐 api_domain: " . ($data['api_domain'] ?? 'N/A') . "\n";
echo "🌍 base_domain: " . ($data['base_domain'] ?? 'N/A') . "\n";
echo "\n📋 scopes:\n";
foreach ($data['scopes'] as $scope) {
    echo "  ✓ " . $scope . "\n";
}

echo "\n=== RESUMO ===\n";
echo "A API deve usar: https://" . ($data['api_domain'] ?? 'N/A') . "/api/v4\n";
echo "Subdomain da conta: itradeagenda.kommo.com (UI apenas)\n";
?>
