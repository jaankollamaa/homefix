// Everything that belongs to one appliance. A pure function, so it is easy to test.

// Returns { tasks, repairs, totalCents }, with the newest repair first.
export function getApplianceHistory(applianceId, tasks, repairs) {
  const ownRepairs = repairs
    .filter((repair) => repair.applianceId === applianceId)
    .sort((a, b) => b.repairDate.localeCompare(a.repairDate));

  return {
    tasks: tasks.filter((task) => task.applianceId === applianceId),
    repairs: ownRepairs,
    // Adding whole cents is exact; a missing cost (null) counts as zero.
    totalCents: ownRepairs.reduce((sum, repair) => sum + (repair.cost ?? 0), 0),
  };
}
