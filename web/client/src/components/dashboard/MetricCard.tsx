export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
}) {
  return (
    <div
      className="bg-white dark:bg-[#141412]
      border border-[#E9E2D8] dark:border-[#262622]
      rounded-2xl p-5 hover:border-[#D6B995] dark:hover:border-[#3D3D36]
      transition-all"
    >
      <div className="flex justify-between items-center">
        <p className="text-sm text-[#898078] dark:text-[#9E998E]">
          {title}
        </p>

        <div
          className="p-2 bg-[#F5F0E9] dark:bg-[#FACC15]/10
          border border-transparent dark:border-[#FACC15]/20
          rounded-xl text-[#A88D70] dark:text-[#FACC15]"
        >
          <Icon size={18} />
        </div>
      </div>

      <h3 className="text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB] mt-5 tracking-tight">
        {value}
      </h3>

      <p className="text-xs text-[#A49A8F] dark:text-[#78746B] mt-2">
        {subtitle}
      </p>
    </div>
  );
}