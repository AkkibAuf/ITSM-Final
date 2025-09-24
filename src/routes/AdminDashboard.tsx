import { motion } from 'framer-motion';

export function AdminDashboard() {
  const stats = [
    { label: 'Open Tickets', value: 42 },
    { label: 'Avg. Resolution (hrs)', value: 18 },
    { label: 'SLA Breaches', value: 2 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold gradient-text">Admin Dashboard</h2>
      <div className="grid sm:grid-cols-3 gap-6">
        {stats.map((s) => (
          <motion.div key={s.label} whileHover={{ y: -2 }} className="card p-6">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{s.value}</p>
          </motion.div>
        ))}
      </div>
      <div className="card p-6">
        <p className="text-gray-700">Charts placeholder. Integrate your preferred charting lib.</p>
      </div>
    </div>
  );
}


