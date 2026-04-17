# Article Platform

A multiuser article publishing platform with a strong focus on PostgreSQL system design. Designed to support high-frequency user interactions (likes, reads, bookmarks) with efficient query patterns and minimal redundancy.  
It includes design of a normalized schema, implementation of stored procedures, triggers, and optimized queries to handle user interactions, personalization, and engagement at scale.

---

## Key Highlights

- Designed a normalized relational schema(3NF) with 10 tables and multiple many-to-many relationships  
- Implemented atomic interaction handling using SQL upserts (`ON CONFLICT`) on composite keys  
- Built personalized and trending feeds using optimized SQL queries  
- Encapsulated business logic at the database layer using stored procedures and triggers  

## Database Design

### Schema (10 Tables)

| Table | Description |
|---|---|
| `users` | Core user accounts: email, username, membership status |
| `user_passwords` | Credentials stored separately from user data, bcrypt hashed |
| `article` | Published articles linked to an author and a topic |
| `topic` | Article categories like Technology, AI, Design, etc.) |
| `tag` | Article labels to group similar articles together |
| `article_tags` | Many-to-many relationship between articles and tags |
| `comment` | Threaded comments with a self-referencing `parent_comment_id` FK |
| `follows` | Many-to-many self-join on `users` |
| `user_article_interactions` | Per-user read/like/bookmark tracker |
| `preferences` | Per-user notification settings |

### Key Design Decisions

**Credential isolation**: `user_passwords` is a separate table with `ON DELETE CASCADE`, keeping password hashes decoupled from user records.

**Upsert-friendly interaction tracking**: `user_article_interactions` uses a composite primary key `(user_id, article_id)`, enabling atomic `INSERT ... ON CONFLICT DO UPDATE` toggling for likes and bookmarks without separate read-check logic.

**Threaded comments**: `comment.parent_comment_id` is a nullable self-referencing FK, allowing arbitrary nesting depth without schema changes.

**Normalization**: Schema is fully normalized (till 3NF) to eliminate redundancy and ensure consistency across user, article, and interaction data. Many-to-many relationships (articles↔tags) are resolved through junction tables. Author details and topic details are referenced by FK rather than duplicated in `article`, to minimise redundancy.

---

## Stored Procedures

Note: The following PL/SQL-style procedures are shown for conceptual clarity; equivalent PostgreSQL implementations were used in the project.

### `mark_article_read(p_user_id, p_article_id)`
Uses `MERGE` to insert a new interaction row or update an existing one, setting `is_read = 1` and stamping `read_on = SYSDATE`. Idempotent: safe to call multiple times.

```sql
CREATE OR REPLACE PROCEDURE mark_article_read (
  p_user_id IN NUMBER, p_article_id IN NUMBER
) AS
BEGIN
  MERGE INTO user_article_interactions dst
  USING DUAL ON (dst.user_id = p_user_id AND dst.article_id = p_article_id)
  WHEN MATCHED THEN
    UPDATE SET is_read = 1, read_on = SYSDATE
  WHEN NOT MATCHED THEN
    INSERT (user_id, article_id, is_read, read_on)
    VALUES (p_user_id, p_article_id, 1, SYSDATE);
  COMMIT;
END;
```

### `toggle_follow(p_follower, p_following)`
Checks for an existing row in `follows` and either deletes it (unfollow) or inserts it (follow): a single procedure handles both directions of the operation.

```sql
CREATE OR REPLACE PROCEDURE toggle_follow (
  p_follower IN NUMBER, p_following IN NUMBER
) AS
  v_cnt NUMBER;
BEGIN
  SELECT COUNT(*) INTO v_cnt FROM follows
  WHERE follower_id = p_follower AND following_id = p_following;
  IF v_cnt > 0 THEN
    DELETE FROM follows WHERE follower_id = p_follower AND following_id = p_following;
  ELSE
    INSERT INTO follows (follower_id, following_id) VALUES (p_follower, p_following);
  END IF;
  COMMIT;
END;
```


---

## Functions

### `get_like_count(p_article_id)` → NUMBER
Returns the total number of likes for an article.

### `get_follower_count(p_user_id)` → NUMBER
Returns the follower count for a user. Used in the recommended authors query to rank results by popularity.

---

## Triggers

### `trg_no_self_follow`
`BEFORE INSERT` on `follows`: raises an application error if `follower_id = following_id`.

### `trg_create_preferences`
`AFTER INSERT` on `users`: automatically inserts a default preferences row for every new user, keeping the `preferences` table in sync without requiring any application-level logic.

---

## Notable Queries

### Trending feed: conditional aggregation
Uses conditional aggregation to compute likes and bookmarks in a single pass over the interactions table, avoiding multiple joins or repeated scans.

```sql 
SELECT a.id, a.title, u.username AS author,
       COUNT(CASE WHEN i.is_liked = TRUE THEN 1 END) AS likes,
       COUNT(CASE WHEN i.is_bookmarked = TRUE THEN 1 END) AS bookmarks,
       COUNT(CASE WHEN i.is_liked = TRUE THEN 1 END) +
       COUNT(CASE WHEN i.is_bookmarked = TRUE THEN 1 END) AS score
FROM user_article_interactions i
JOIN article a ON a.id = i.article_id
JOIN users u ON u.id = a.author_id
WHERE i.read_on >= CURRENT_DATE - 30
GROUP BY a.id, a.title, u.username
ORDER BY score DESC LIMIT 10;
```

### Personalised feed: correlated subqueries
Combines follow relationships and past user preferences using subqueries, while excluding already-read content to improve relevance.

```sql
SELECT a.id, a.title, u2.username AS author, t.name AS topic
FROM article a
JOIN users u2 ON u2.id = a.author_id
JOIN topic t ON t.id = a.topic_id
WHERE (
  a.author_id IN (SELECT following_id FROM follows WHERE follower_id = 1)
  OR
  a.topic_id IN (
    SELECT DISTINCT a2.topic_id
    FROM user_article_interactions i2
    JOIN article a2 ON a2.id = i2.article_id
    WHERE i2.user_id = 1 AND i2.is_liked = TRUE
  )
)
AND a.id NOT IN (
  SELECT article_id FROM user_article_interactions
  WHERE user_id = 1 AND is_read = TRUE
)
ORDER BY a.published_date DESC;
```

### Keyword search: UNION across entity types
Returns matched articles, authors, and topics under a unified result set with a `type` discriminator column.

```sql
SELECT 'article' AS type, a.title AS result, a.id FROM article a WHERE LOWER(a.title) LIKE '%design%'
UNION ALL
SELECT 'author', u.username, u.id FROM users u WHERE LOWER(u.username) LIKE '%design%'
UNION ALL
SELECT 'topic', t.name, t.id FROM topic t WHERE LOWER(t.name) LIKE '%design%';
```

---

## Integration Layer

A lightweight Node.js/Express API connects to PostgreSQL via a connection pool, exposing endpoints for authentication, article management, and interactions.
- Client → API (Node.js) → PostgreSQL
                     ↳ Procedures / Triggers / Queries

## Key Learnings

- Designing relational schemas for real-world interaction systems  
- Writing efficient SQL for personalization and ranking  
- Using database-level logic (procedures/triggers) to simplify application code  

## How to run

To run locally, create `server/.env`:

```
DATABASE_URL=postgresql://neondb_owner:npg_6AktcIhQeYf8@ep-fragrant-unit-amazks2z-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

```bash
cd server && npm install && node index.js
cd client && npm install && npm start
```

