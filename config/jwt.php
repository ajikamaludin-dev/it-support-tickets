<?php

return [
    'secret' => env('JWT_SECRET'),
    'ttl' => env('JWT_TTL', 900),
    'refresh_ttl' => env('JWT_REFRESH_TTL', 604800),
    'algorithm' => 'HS256',
];
