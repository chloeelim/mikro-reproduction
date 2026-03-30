import { MikroORM } from "@mikro-orm/sqlite";
import { Author, Book } from "./entities";

let orm: MikroORM;

beforeAll(async () => {
  orm = await MikroORM.init({
    dbName: ":memory:",
    entities: [Author, Book],
    debug: ["query", "query-params"],
    allowGlobalContext: true, // only for testing
  });
});

beforeEach(async () => {
  await orm.schema.refreshDatabase();
  orm.em.clear();
});

afterAll(async () => {
  await orm.close(true);
});

// Bug: when a book is created without explicit createdAt/updatedAt (relying on
// the sql.now() default), and error is thrown
test("errors when some book omits createdAt/updatedAt timestamps", async () => {
  const author = orm.em.create(Author, { name: "Foo" });
  await orm.em.persist(author).flush();

  author.books.set([
    orm.em.create(Book, {
      title: "Book 1",
      author,
      createdAt: "2025-04-10",
      updatedAt: "2025-05-12",
    }),
    orm.em.create(Book, { title: "Book 2", author }), // No explicit createdAt/updatedAt defined
  ]);
  await orm.em.persist(author).flush();

  const result = await orm.em.findOneOrFail(
    Author,
    { name: "Foo" },
    { populate: ["books"] },
  );
  expect(result.books.length).toBe(2); // Instead, error is thrown
});

// Control: when all books explicitly provide createdAt/updatedAt, the collection
// length is correct.
test("collection length is correct when all books provide explicit timestamps", async () => {
  const author = orm.em.create(Author, { name: "Foo" });
  await orm.em.persist(author).flush();

  author.books.set([
    orm.em.create(Book, {
      title: "Book 1",
      author,
      createdAt: "2025-04-10",
      updatedAt: "2025-05-12",
    }),
    orm.em.create(Book, {
      title: "Book 2",
      author,
      createdAt: "2025-06-10",
      updatedAt: "2025-07-12",
    }),
  ]);
  await orm.em.persist(author).flush();

  const result = await orm.em.findOneOrFail(
    Author,
    { name: "Foo" },
    { populate: ["books"] },
  );
  expect(result.books.length).toBe(2);
});

// Control: when all books do not explicitly provide createdAt/updatedAt, the
// collection length is correct.
test("collection length is correct when all books do not provide explicit timestamps", async () => {
  const author = orm.em.create(Author, { name: "Foo" });
  await orm.em.persist(author).flush();

  author.books.set([
    orm.em.create(Book, { title: "Book 1", author }),
    orm.em.create(Book, { title: "Book 2", author }),
  ]);
  await orm.em.persist(author).flush();

  const result = await orm.em.findOneOrFail(
    Author,
    { name: "Foo" },
    { populate: ["books"] },
  );
  expect(result.books.length).toBe(2);
});
