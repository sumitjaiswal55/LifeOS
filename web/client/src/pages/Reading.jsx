
import { useEffect, useMemo, useState } from "react";
import {
  Plus, BookOpen, Clock3, Bookmark, Trash2,
  Search, Star, BookMarked, X
} from "lucide-react";

const KEY = "lifeos-reading";

const initialData = {
  books: [],
  sessions: [],
  notes: [],
};

const card =
  "bg-white dark:bg-[#302E2A] border border-[#E5DED4] dark:border-[#48443D] rounded-2xl p-5";

const input =
  "w-full bg-[#F5F1EB] dark:bg-[#393630] border border-[#E5DED4] dark:border-[#48443D] rounded-xl px-4 py-3 outline-none text-[#24221F] dark:text-[#F5F1EB]";

const button =
  "bg-[#A88D70] text-white rounded-xl px-4 py-3 text-sm flex items-center justify-center gap-2";

export default function Reading() {
  const [data, setData] = useState(() => {
    try {
      return {
        ...initialData,
        ...JSON.parse(localStorage.getItem(KEY) || "{}"),
      };
    } catch {
      return initialData;
    }
  });

  const [tab, setTab] = useState("Library");
  const [search, setSearch] = useState("");
  const [showBook, setShowBook] = useState(false);
  const [showSession, setShowSession] = useState(false);
  const [showNote, setShowNote] = useState(false);

  const [book, setBook] = useState({
    title: "",
    author: "",
    genre: "Personal Development",
    totalPages: "",
    status: "Want to Read",
  });

  const [session, setSession] = useState({
    bookId: "",
    pages: "",
    minutes: "",
    date: new Date().toISOString().slice(0, 10),
    reflection: "",
  });

  const [note, setNote] = useState({
    bookId: "",
    type: "Key Idea",
    content: "",
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const completedBooks = data.books.filter(
    (b) => b.status === "Completed"
  ).length;

  const totalPages = data.sessions.reduce(
    (sum, s) => sum + Number(s.pages), 0
  );

  const totalMinutes = data.sessions.reduce(
    (sum, s) => sum + Number(s.minutes), 0
  );

  const filteredBooks = useMemo(() => {
    return data.books.filter((b) =>
      `${b.title} ${b.author} ${b.genre}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [data.books, search]);

  const addBook = (e) => {
    e.preventDefault();
    if (!book.title.trim() || !book.totalPages || Number(book.totalPages) <= 0) return;

    setData((prev) => ({
      ...prev,
      books: [
        {
          ...book,
          id: crypto.randomUUID(),
          totalPages: Number(book.totalPages),
          currentPage: 0,
          rating: 0,
          addedAt: new Date().toISOString(),
        },
        ...prev.books,
      ],
    }));

    setBook({
      title: "",
      author: "",
      genre: "Personal Development",
      totalPages: "",
      status: "Want to Read",
    });
    setShowBook(false);
  };

  const addSession = (e) => {
    e.preventDefault();

    if (!session.bookId || !session.pages || Number(session.pages) <= 0) return;
    if (!session.minutes || Number(session.minutes) <= 0) return;

    const selectedBook = data.books.find((b) => b.id === session.bookId);
    if (!selectedBook) return;

    const pagesRead = Number(session.pages);
    if (selectedBook.currentPage + pagesRead > selectedBook.totalPages) {
      alert("Pages read cannot exceed the book's remaining pages.");
      return;
    }

    const newPage = selectedBook.currentPage + pagesRead;
    const completed = newPage >= selectedBook.totalPages;

    setData((prev) => ({
      ...prev,
      sessions: [
        {
          ...session,
          id: crypto.randomUUID(),
          pages: pagesRead,
          minutes: Number(session.minutes),
          createdAt: new Date().toISOString(),
        },
        ...prev.sessions,
      ],
      books: prev.books.map((b) =>
        b.id === session.bookId
          ? {
              ...b,
              currentPage: newPage,
              status: completed ? "Completed" : "Reading",
              completedAt: completed ? new Date().toISOString() : b.completedAt,
            }
          : b
      ),
    }));

    setSession({
      bookId: "",
      pages: "",
      minutes: "",
      date: new Date().toISOString().slice(0, 10),
      reflection: "",
    });
    setShowSession(false);
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!note.bookId || !note.content.trim()) return;

    setData((prev) => ({
      ...prev,
      notes: [
        {
          ...note,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        },
        ...prev.notes,
      ],
    }));

    setNote({ bookId: "", type: "Key Idea", content: "" });
    setShowNote(false);
  };

  const updateStatus = (id, status) => {
    setData((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === id ? { ...b, status } : b
      ),
    }));
  };

  const rateBook = (id, rating) => {
    setData((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === id ? { ...b, rating } : b
      ),
    }));
  };

  const deleteBook = (id) => {
    setData((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== id),
      sessions: prev.sessions.filter((s) => s.bookId !== id),
      notes: prev.notes.filter((n) => n.bookId !== id),
    }));
  };

  const bookName = (id) =>
    data.books.find((b) => b.id === id)?.title || "Unknown book";

  const tabs = ["Library", "Sessions", "Notes"];

  return (
    <div className="min-h-screen bg-[#F5F1EB] dark:bg-[#242321] p-6 lg:p-8 space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <p className="text-sm text-[#A88D70] font-medium">KNOWLEDGE & LEARNING</p>
          <h1 className="text-3xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
            Reading & Growth
          </h1>
          <p className="text-sm text-[#8B8176] mt-2">
            Read with intention. Capture what you learn.
          </p>
        </div>
        <button onClick={() => setShowBook(true)} className={button}>
          <Plus size={18} /> Add a Book
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Books in Library", value: data.books.length, icon: BookOpen },
          { label: "Books Completed", value: completedBooks, icon: BookMarked },
          { label: "Pages Read", value: totalPages, icon: Bookmark },
          { label: "Reading Hours", value: (totalMinutes / 60).toFixed(1), icon: Clock3 },
        ].map((item) => (
          <div key={item.label} className={card}>
            <item.icon className="text-[#A88D70]" size={21} />
            <p className="text-sm text-[#8B8176] mt-4">{item.label}</p>
            <h2 className="text-2xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Reading activity */}
      <section className={card}>
        <div className="flex justify-between items-center gap-3">
          <div>
            <h2 className="font-semibold text-[#24221F] dark:text-[#F5F1EB]">
              Reading Activity
            </h2>
            <p className="text-xs text-[#8B8176] mt-1">
              Your latest reading sessions
            </p>
          </div>
          <button
            onClick={() => setShowSession(true)}
            disabled={data.books.length === 0}
            className={`${button} disabled:opacity-40`}
          >
            <Plus size={17} /> Log Session
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="bg-[#F5F1EB] dark:bg-[#393630] rounded-xl p-3">
            <p className="text-xs text-[#8B8176]">Sessions</p>
            <p className="text-xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
              {data.sessions.length}
            </p>
          </div>
          <div className="bg-[#F5F1EB] dark:bg-[#393630] rounded-xl p-3">
            <p className="text-xs text-[#8B8176]">Pages</p>
            <p className="text-xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
              {totalPages}
            </p>
          </div>
          <div className="bg-[#F5F1EB] dark:bg-[#393630] rounded-xl p-3">
            <p className="text-xs text-[#8B8176]">Hours</p>
            <p className="text-xl font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-1">
              {(totalMinutes / 60).toFixed(1)}
            </p>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl text-sm whitespace-nowrap ${
              tab === t
                ? "bg-[#A88D70] text-white"
                : "bg-white dark:bg-[#302E2A] text-[#8B8176] border border-[#E5DED4] dark:border-[#48443D]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Library */}
      {tab === "Library" && (
        <section className={card}>
          <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
            <div>
              <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
                My Library
              </h2>
              <p className="text-xs text-[#8B8176] mt-1">
                Your personal collection
              </p>
            </div>
            <div className="relative sm:max-w-xs">
              <Search size={17} className="absolute left-3 top-3.5 text-[#8B8176]" />
              <input
                className={`${input} pl-10`}
                placeholder="Search books..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredBooks.map((b) => {
              const progress = Math.min(
                (b.currentPage / b.totalPages) * 100, 100
              );

              return (
                <div
                  key={b.id}
                  className="border border-[#E5DED4] dark:border-[#48443D] rounded-2xl p-4"
                >
                  <div className="flex justify-between">
                    <div className="p-3 bg-[#EEE8DF] dark:bg-[#393630] rounded-xl">
                      <BookOpen className="text-[#A88D70]" />
                    </div>
                    <button onClick={() => deleteBook(b.id)}>
                      <Trash2 size={17} className="text-[#8B8176]" />
                    </button>
                  </div>

                  <h3 className="font-semibold text-[#24221F] dark:text-[#F5F1EB] mt-4">
                    {b.title}
                  </h3>
                  <p className="text-xs text-[#8B8176] mt-1">
                    {b.author || "Unknown author"} · {b.genre}
                  </p>

                  <div className="flex justify-between mt-5 text-xs">
                    <span className="text-[#8B8176]">{b.status}</span>
                    <span className="text-[#8B8176]">
                      {b.currentPage}/{b.totalPages} pages
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[#EEE8DF] dark:bg-[#393630] mt-2 overflow-hidden">
                    <div
                      className="h-full bg-[#A88D70]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => rateBook(b.id, star)}
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            size={15}
                            className={star <= b.rating ? "fill-[#A88D70] text-[#A88D70]" : "text-[#B8AFA3]"}
                          />
                        </button>
                      ))}
                    </div>

                    <select
                      value={b.status}
                      onChange={(e) => updateStatus(b.id, e.target.value)}
                      className="text-xs bg-[#F5F1EB] dark:bg-[#393630] text-[#24221F] dark:text-[#F5F1EB] rounded-lg p-2 outline-none"
                    >
                      <option>Want to Read</option>
                      <option>Reading</option>
                      <option>Completed</option>
                      <option>On Hold</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBooks.length === 0 && (
            <p className="text-sm text-[#8B8176] text-center py-10">
              No books found. Add your first book to get started.
            </p>
          )}
        </section>
      )}

      {/* Sessions */}
      {tab === "Sessions" && (
        <section className={card}>
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
              Reading History
            </h2>
            <button
              onClick={() => setShowSession(true)}
              disabled={data.books.length === 0}
              className={`${button} disabled:opacity-40`}
            >
              <Plus size={17} /> Log Session
            </button>
          </div>

          <div className="space-y-3">
            {data.sessions.map((s) => (
              <div key={s.id} className="flex items-start gap-3 border-b border-[#E5DED4] dark:border-[#48443D] pb-4">
                <div className="p-3 bg-[#EEE8DF] dark:bg-[#393630] rounded-xl">
                  <Clock3 size={19} className="text-[#A88D70]" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-[#24221F] dark:text-[#F5F1EB]">
                    {bookName(s.bookId)}
                  </p>
                  <p className="text-xs text-[#8B8176] mt-1">
                    {s.date} · {s.pages} pages · {s.minutes} minutes
                  </p>
                  {s.reflection && (
                    <p className="text-sm text-[#8B8176] mt-2">{s.reflection}</p>
                  )}
                </div>
                <button
                  onClick={() => setData((p) => ({
                    ...p,
                    sessions: p.sessions.filter((x) => x.id !== s.id),
                  }))}
                >
                  <Trash2 size={16} className="text-[#8B8176]" />
                </button>
              </div>
            ))}
            {data.sessions.length === 0 && (
              <p className="text-sm text-[#8B8176] py-8 text-center">
                No reading sessions recorded.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Notes */}
      {tab === "Notes" && (
        <section className={card}>
          <div className="flex justify-between items-center mb-5">
            <div>
              <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
                Knowledge Vault
              </h2>
              <p className="text-xs text-[#8B8176] mt-1">
                Save ideas worth remembering.
              </p>
            </div>
            <button
              onClick={() => setShowNote(true)}
              disabled={data.books.length === 0}
              className={`${button} disabled:opacity-40`}
            >
              <Plus size={17} /> Add Note
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {data.notes.map((n) => (
              <div key={n.id} className="bg-[#F5F1EB] dark:bg-[#393630] rounded-xl p-4">
                <div className="flex justify-between">
                  <span className="text-xs text-[#A88D70]">{n.type}</span>
                  <button
                    onClick={() => setData((p) => ({
                      ...p,
                      notes: p.notes.filter((x) => x.id !== n.id),
                    }))}
                  >
                    <Trash2 size={15} className="text-[#8B8176]" />
                  </button>
                </div>
                <h3 className="font-medium text-sm text-[#24221F] dark:text-[#F5F1EB] mt-2">
                  {bookName(n.bookId)}
                </h3>
                <p className="text-sm text-[#8B8176] mt-2 whitespace-pre-wrap">
                  {n.content}
                </p>
                <p className="text-xs text-[#8B8176] mt-3">
                  {new Date(n.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>

          {data.notes.length === 0 && (
            <p className="text-sm text-[#8B8176] text-center py-8">
              Your knowledge vault is empty.
            </p>
          )}
        </section>
      )}

      {/* Add Book Modal */}
      {showBook && (
        <Modal title="Add to Library" onClose={() => setShowBook(false)}>
          <form onSubmit={addBook} className="space-y-3">
            <input required className={input} placeholder="Book title" value={book.title} onChange={(e) => setBook((p) => ({ ...p, title: e.target.value }))} />
            <input className={input} placeholder="Author" value={book.author} onChange={(e) => setBook((p) => ({ ...p, author: e.target.value }))} />
            <select className={input} value={book.genre} onChange={(e) => setBook((p) => ({ ...p, genre: e.target.value }))}>
              {["Personal Development", "Technology", "Business", "Fiction", "Biography", "Psychology", "Other"].map((g) => <option key={g}>{g}</option>)}
            </select>
            <input required min="1" type="number" className={input} placeholder="Total pages" value={book.totalPages} onChange={(e) => setBook((p) => ({ ...p, totalPages: e.target.value }))} />
            <select className={input} value={book.status} onChange={(e) => setBook((p) => ({ ...p, status: e.target.value }))}>
              <option>Want to Read</option>
              <option>Reading</option>
              <option>On Hold</option>
            </select>
            <button className={`${button} w-full`}>Add Book</button>
          </form>
        </Modal>
      )}

      {/* Session Modal */}
      {showSession && (
        <Modal title="Log Reading Session" onClose={() => setShowSession(false)}>
          <form onSubmit={addSession} className="space-y-3">
            <select required className={input} value={session.bookId} onChange={(e) => setSession((p) => ({ ...p, bookId: e.target.value }))}>
              <option value="">Select book</option>
              {data.books.filter((b) => b.status !== "Completed").map((b) => (
                <option key={b.id} value={b.id}>{b.title}</option>
              ))}
            </select>
            <input required min="1" type="number" className={input} placeholder="Pages read" value={session.pages} onChange={(e) => setSession((p) => ({ ...p, pages: e.target.value }))} />
            <input required min="1" type="number" className={input} placeholder="Minutes spent" value={session.minutes} onChange={(e) => setSession((p) => ({ ...p, minutes: e.target.value }))} />
            <input required type="date" className={input} value={session.date} onChange={(e) => setSession((p) => ({ ...p, date: e.target.value }))} />
            <textarea className={input} rows={3} placeholder="What did you learn?" value={session.reflection} onChange={(e) => setSession((p) => ({ ...p, reflection: e.target.value }))} />
            <button className={`${button} w-full`}>Save Session</button>
          </form>
        </Modal>
      )}

      {/* Note Modal */}
      {showNote && (
        <Modal title="Save an Insight" onClose={() => setShowNote(false)}>
          <form onSubmit={addNote} className="space-y-3">
            <select required className={input} value={note.bookId} onChange={(e) => setNote((p) => ({ ...p, bookId: e.target.value }))}>
              <option value="">Select book</option>
              {data.books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
            </select>
            <select className={input} value={note.type} onChange={(e) => setNote((p) => ({ ...p, type: e.target.value }))}>
              <option>Key Idea</option>
              <option>Quote</option>
              <option>Action Point</option>
              <option>Reflection</option>
            </select>
            <textarea required rows={5} className={input} placeholder="Write your insight..." value={note.content} onChange={(e) => setNote((p) => ({ ...p, content: e.target.value }))} />
            <button className={`${button} w-full`}>Save Insight</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#302E2A] rounded-2xl p-5 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-semibold text-lg text-[#24221F] dark:text-[#F5F1EB]">
            {title}
          </h2>
          <button onClick={onClose}>
            <X size={20} className="text-[#8B8176]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
