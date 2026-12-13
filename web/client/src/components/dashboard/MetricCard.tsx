
export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
}) {
  return (
    <div className="bg-white dark:bg-[#302E2A]
      border border-[#E9E2D8] dark:border-[#48443D]
      rounded-2xl p-5 hover:shadow-sm transition">

      <div className="flex justify-between items-center">
        <p className="text-sm text-[#898078] dark:text-[#B8AFA3]">
          {title}
        </p>

        <div className="p-2 bg-[#F5F0E9] dark:bg-[#484137]
          rounded-lg text-[#A88D70] dark:text-[#D6B995]">
          <Icon size={19} />
        </div>
      </div>

      <h3 className="text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB] mt-5">
        {value}
      </h3>

      <p className="text-xs text-[#A49A8F] dark:text-[#B8AFA3] mt-2">
        {subtitle}
      </p>
    </div>
  );
}
