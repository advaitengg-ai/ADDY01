-- Populate Article.searchVector from title, excerpt, and tags whenever a
-- row is inserted or those columns change, and index it for full-text
-- search. Prisma's schema DSL can't express generated tsvector columns or
-- triggers, so this is hand-written.

CREATE FUNCTION article_search_vector_update() RETURNS trigger AS $$
BEGIN
  NEW."searchVector" :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.excerpt, '')), 'B') ||
    setweight(to_tsvector('english', array_to_string(coalesce(NEW.tags, ARRAY[]::text[]), ' ')), 'C');
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER article_search_vector_trigger
  BEFORE INSERT OR UPDATE OF title, excerpt, tags ON "Article"
  FOR EACH ROW EXECUTE FUNCTION article_search_vector_update();

CREATE INDEX "Article_searchVector_idx" ON "Article" USING GIN ("searchVector");
