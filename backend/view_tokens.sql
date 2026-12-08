-- Query to view all tokens in the database
SELECT 
    t.id,
    t.admin_id,
    a.email as admin_email,
    LEFT(t.token, 50) || '...' as token_preview,
    t.created_at,
    t.expires_at,
    CASE 
        WHEN t.expires_at > NOW() THEN 'Active'
        ELSE 'Expired'
    END as status
FROM tokens t
JOIN admins a ON t.admin_id = a.id
ORDER BY t.created_at DESC;

-- Query to count active tokens
SELECT COUNT(*) as active_tokens
FROM tokens
WHERE expires_at > NOW();

-- Query to count expired tokens
SELECT COUNT(*) as expired_tokens
FROM tokens
WHERE expires_at <= NOW();

-- Query to see tokens for a specific admin
SELECT 
    id,
    LEFT(token, 50) || '...' as token_preview,
    created_at,
    expires_at
FROM tokens
WHERE admin_id = 1;  -- Change to specific admin_id
