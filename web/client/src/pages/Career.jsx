
import { useMemo, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  Code2,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  Clock3,
  Target,
  X,
  TrendingUp,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const courseStatuses = ["All", "In Progress", "Completed"];

const skillLevels = ["Beginner", "Intermediate", "Advanced"];

const levelColors = {
  Beginner: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  Intermediate: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  Advanced: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

export default function Career() {
  const { data, updateSection } = useLifeOS();

  const career = data?.career || {
    courses: [],
    skills: [],
  };

  const courses = career.courses || [];
  const skills = career.skills || [];

  const [activeTab, setActiveTab] = useState("Courses");
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showSkillForm, setShowSkillForm] = useState(false);

  const [courseForm, setCourseForm] = useState({
    title: "",
    platform: "",
    category: "Development",
  });

  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "Technical",
    level: "Beginner",
  });

  // Central career data updater
  const updateCareer = (updater) => {
    updateSection("career", (previous) => ({
      courses: previous?.courses || [],
      skills: previous?.skills || [],
      ...updater({
        courses: previous?.courses || [],
        skills: previous?.skills || [],
      }),
    }));
  };

  // Statistics
  const completedCourses = courses.filter(
    (course) => course.status === "Completed"
  ).length;

  const ongoingCourses = courses.filter(
    (course) => course.status !== "Completed"
  ).length;

  const averageProgress = courses.length
    ? Math.round(
        courses.reduce(
          (total, course) =>
            total + (course.status === "Completed" ? 100 : Number(course.progress) || 0),
          0
        ) / courses.length
      )
    : 0;

  // Course operations
  const addCourse = (e) => {
    e.preventDefault();

    if (!courseForm.title.trim()) return;

    const newCourse = {
      id: crypto.randomUUID(),
      title: courseForm.title.trim(),
      platform: courseForm.platform.trim(),
      category: courseForm.category,
      status: "In Progress",
      progress: 0,
      createdAt: new Date().toISOString(),
    };

    updateCareer((previous) => ({
      courses: [newCourse, ...previous.courses],
      skills: previous.skills,
    }));

    setCourseForm({
      title: "",
      platform: "",
      category: "Development",
    });

    setShowCourseForm(false);
  };

  const updateCourseProgress = (id, progress) => {
    const value = Math.min(100, Math.max(0, Number(progress)));

    updateCareer((previous) => ({
      ...previous,
      courses: previous.courses.map((course) =>
        course.id === id
          ? {
              ...course,
              progress: value,
              status: value === 100 ? "Completed" : "In Progress",
            }
          : course
      ),
    }));
  };

  const deleteCourse = (id) => {
    updateCareer((previous) => ({
      ...previous,
      courses: previous.courses.filter((course) => course.id !== id),
    }));
  };

  // Skill operations
  const addSkill = (e) => {
    e.preventDefault();

    if (!skillForm.name.trim()) return;

    const newSkill = {
      id: crypto.randomUUID(),
      name: skillForm.name.trim(),
      category: skillForm.category,
      level: skillForm.level,
      createdAt: new Date().toISOString(),
    };

    updateCareer((previous) => ({
      courses: previous.courses,
      skills: [newSkill, ...previous.skills],
    }));

    setSkillForm({
      name: "",
      category: "Technical",
      level: "Beginner",
    });

    setShowSkillForm(false);
  };

  const updateSkillLevel = (id, level) => {
    updateCareer((previous) => ({
      ...previous,
      skills: previous.skills.map((skill) =>
        skill.id === id ? { ...skill, level } : skill
      ),
    }));
  };

  const deleteSkill = (id) => {
    updateCareer((previous) => ({
      ...previous,
      skills: previous.skills.filter((skill) => skill.id !== id),
    }));
  };

  // Course filtering
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch = `${course.title} ${course.platform || ""} ${course.category || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Completed"
          ? course.status === "Completed"
          : course.status !== "Completed");

      return matchesSearch && matchesFilter;
    });
  }, [courses, search, activeFilter]);

  const stats = [
    {
      label: "Total Courses",
      value: courses.length,
      icon: BookOpen,
    },
    {
      label: "In Progress",
      value: ongoingCourses,
      icon: Clock3,
    },
    {
      label: "Completed",
      value: completedCourses,
      icon: CheckCircle2,
    },
    {
      label: "Skills Tracked",
      value: skills.length,
      icon: Code2,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F1EB] p-6 dark:bg-[#242321] lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
            Build skills. Learn consistently. Grow professionally.
          </p>

          <h1 className="mt-2 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
            Career & Academics
          </h1>

          <p className="mt-2 text-sm text-[#8B8176] dark:text-[#B8AFA3]">
            Track your learning journey and professional development.
          </p>
        </div>

        <GraduationCap
          size={34}
          className="text-[#A88D70]"
        />
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B8176] dark:text-[#B8AFA3]">
                  {stat.label}
                </p>

                <Icon size={19} className="text-[#A88D70]" />
              </div>

              <h2 className="mt-3 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Learning Progress */}
      <div className="mb-8 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F5F0E9] p-3 dark:bg-[#484137]">
              <TrendingUp size={20} className="text-[#A88D70]" />
            </div>

            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                Learning Progress
              </h2>

              <p className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
                Average progress across your courses
              </p>
            </div>
          </div>

          <span className="text-xl font-semibold text-[#A88D70]">
            {averageProgress}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
          <div
            className="h-full rounded-full bg-[#A88D70] transition-all duration-300"
            style={{ width: `${averageProgress}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {["Courses", "Skills"].map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSearch("");
              }}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                activeTab === tab
                  ? "bg-[#A88D70] text-white"
                  : "bg-white text-[#655B50] hover:bg-[#EEE8DF] dark:bg-[#302E2A] dark:text-[#D0C8BD] dark:hover:bg-[#393630]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          onClick={() =>
            activeTab === "Courses"
              ? setShowCourseForm(true)
              : setShowSkillForm(true)
          }
          className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#92785D]"
        >
          <Plus size={17} />
          Add {activeTab === "Courses" ? "Course" : "Skill"}
        </button>
      </div>

      {/* Course Form */}
      {showCourseForm && (
        <div className="mb-6 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
              Add New Course
            </h3>

            <button onClick={() => setShowCourseForm(false)}>
              <X size={19} className="text-[#958B80]" />
            </button>
          </div>

          <form onSubmit={addCourse} className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={courseForm.title}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  title: e.target.value,
                })
              }
              placeholder="Course name"
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            />

            <input
              value={courseForm.platform}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  platform: e.target.value,
                })
              }
              placeholder="Platform (e.g. Udemy, Coursera)"
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            />

            <select
              value={courseForm.category}
              onChange={(e) =>
                setCourseForm({
                  ...courseForm,
                  category: e.target.value,
                })
              }
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            >
              <option>Development</option>
              <option>Computer Science</option>
              <option>Data Science</option>
              <option>Business</option>
              <option>Other</option>
            </select>

            <button
              type="submit"
              className="rounded-xl bg-[#A88D70] p-3 text-sm font-medium text-white hover:bg-[#92785D]"
            >
              Save Course
            </button>
          </form>
        </div>
      )}

      {/* Skill Form */}
      {showSkillForm && (
        <div className="mb-6 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
              Add New Skill
            </h3>

            <button onClick={() => setShowSkillForm(false)}>
              <X size={19} className="text-[#958B80]" />
            </button>
          </div>

          <form onSubmit={addSkill} className="grid gap-3 sm:grid-cols-3">
            <input
              required
              value={skillForm.name}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  name: e.target.value,
                })
              }
              placeholder="Skill name (e.g. React)"
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            />

            <select
              value={skillForm.category}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  category: e.target.value,
                })
              }
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            >
              <option>Technical</option>
              <option>Soft Skills</option>
              <option>Tools</option>
              <option>Other</option>
            </select>

            <select
              value={skillForm.level}
              onChange={(e) =>
                setSkillForm({
                  ...skillForm,
                  level: e.target.value,
                })
              }
              className="rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            >
              {skillLevels.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-xl bg-[#A88D70] p-3 text-sm font-medium text-white hover:bg-[#92785D] sm:col-span-3"
            >
              Save Skill
            </button>
          </form>
        </div>
      )}

      {/* Courses */}
      {activeTab === "Courses" && (
        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
              My Learning Library
            </h2>

            <div className="flex flex-wrap gap-2">
              {courseStatuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setActiveFilter(status)}
                  className={`rounded-lg px-3 py-2 text-xs ${
                    activeFilter === status
                      ? "bg-[#A88D70] text-white"
                      : "bg-[#F5F1EB] text-[#655B50] dark:bg-[#393630] dark:text-[#D0C8BD]"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] px-3 dark:border-[#48443D] dark:bg-[#393630]">
            <Search size={17} className="text-[#958B80]" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full bg-transparent py-3 text-sm text-[#292621] outline-none dark:text-[#F5F1EB]"
            />
          </div>

          {filteredCourses.length === 0 ? (
            <div className="py-12 text-center">
              <BookOpen size={34} className="mx-auto text-[#C6B6A4]" />

              <p className="mt-3 text-sm text-[#77716A] dark:text-[#D0C8BD]">
                No courses found.
              </p>

              <p className="mt-1 text-xs text-[#A49A8F]">
                Add your first course to start tracking your learning.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="rounded-xl border border-[#EEE8DF] p-4 dark:border-[#48443D]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-[#F5F0E9] p-3 dark:bg-[#484137]">
                        <BookOpen size={19} className="text-[#A88D70]" />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
                          {course.title}
                        </h3>

                        <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                          {course.platform || "Self Learning"} · {course.category || "Other"}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteCourse(course.id)}
                      aria-label="Delete course"
                      className="rounded-lg p-2 text-[#A49A8F] hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs text-[#8B8176] dark:text-[#B8AFA3]">
                      Course progress
                    </span>

                    <span className="text-xs font-semibold text-[#A88D70]">
                      {course.status === "Completed"
                        ? 100
                        : Number(course.progress) || 0}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                    <div
                      className="h-full rounded-full bg-[#A88D70] transition-all"
                      style={{
                        width: `${
                          course.status === "Completed"
                            ? 100
                            : Number(course.progress) || 0
                        }%`,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-medium ${
                        course.status === "Completed"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {course.status || "In Progress"}
                    </span>

                    <select
                      value={
                        course.status === "Completed"
                          ? "100"
                          : String(course.progress || 0)
                      }
                      onChange={(e) =>
                        updateCourseProgress(course.id, e.target.value)
                      }
                      aria-label="Update course progress"
                      className="rounded-lg border border-[#E9E2D8] bg-[#F8F6F2] px-2 py-2 text-xs outline-none dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
                    >
                      <option value="0">0% complete</option>
                      <option value="25">25% complete</option>
                      <option value="50">50% complete</option>
                      <option value="75">75% complete</option>
                      <option value="100">100% complete</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Skills */}
      {activeTab === "Skills" && (
        <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                My Skills
              </h2>

              <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                Track your technical and professional abilities.
              </p>
            </div>

            <Target size={21} className="text-[#A88D70]" />
          </div>

          {skills.length === 0 ? (
            <div className="py-12 text-center">
              <Code2 size={34} className="mx-auto text-[#C6B6A4]" />

              <p className="mt-3 text-sm text-[#77716A] dark:text-[#D0C8BD]">
                No skills added yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {skills.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-xl border border-[#EEE8DF] p-4 dark:border-[#48443D]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
                        {skill.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                        {skill.category || "Technical"}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteSkill(skill.id)}
                      aria-label="Delete skill"
                      className="rounded-lg p-2 text-[#A49A8F] hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-xs text-[#958B80] dark:text-[#B8AFA3]">
                      Proficiency level
                    </label>

                    <select
                      value={skill.level || "Beginner"}
                      onChange={(e) =>
                        updateSkillLevel(skill.id, e.target.value)
                      }
                      className={`w-full rounded-lg border-0 px-3 py-2 text-xs font-medium outline-none ${
                        levelColors[skill.level || "Beginner"]
                      }`}
                    >
                      {skillLevels.map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
