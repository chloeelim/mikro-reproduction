import {
  Entity,
  ManyToOne,
  OneToMany,
  Opt,
  PrimaryKey,
  Property,
  PropertyOptions,
  sql,
} from "@mikro-orm/core";
import { Collection, Ref } from "@mikro-orm/sqlite";

// These decorators use sql.now() as the DB-level default — the ORM does not
// supply a value at the application layer, so the column default fires on INSERT.
export const CreatedAt = (props?: PropertyOptions<object>) => {
  return Property({ type: "timestamptz", default: sql.now(), ...props });
};

export const UpdatedAt = (props?: PropertyOptions<object>) => {
  return Property({
    type: "timestamptz",
    default: sql.now(),
    onUpdate: () => sql.now(),
    ...props,
  });
};

@Entity()
export class Author {
  @PrimaryKey()
  id!: number;

  @Property()
  name: string;

  @OneToMany(() => Book, (book) => book.author)
  books = new Collection<Book>(this);

  @CreatedAt()
  createdAt!: Opt<Date>;

  @UpdatedAt()
  updatedAt!: Opt<Date>;

  constructor(name: string) {
    this.name = name;
  }
}

@Entity()
export class Book {
  @PrimaryKey()
  id!: number;

  @Property()
  title: string;

  @ManyToOne(() => Author, { ref: true })
  author: Ref<Author>;

  @CreatedAt()
  createdAt!: Opt<Date>;

  @UpdatedAt()
  updatedAt!: Opt<Date>;

  constructor(title: string, author: Ref<Author>) {
    this.title = title;
    this.author = author;
  }
}
