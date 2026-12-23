const DashboardHeading = ({ title, description }) => {
  return (
    <div className="border-b border-white/5 pb-5">
      <h1 className="break-words text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
};

export default DashboardHeading;
