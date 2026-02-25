const actions = ["INSERT", "UPDATE", "DELETE"];
const tables = ["rs.classesx", "rs.prices", "rs.users", "rs.inventory", "rs.shipping"];
const usernames = ["admin", "manager_01", "system_bot", "dev_team", "support_user"];

export const allSimulationsAuditsMock = Array.from({ length: 5 }, (_, index) => {
  const id = 1000 + index; // IDs de 1000 à 1149
  const action = actions[Math.floor(Math.random() * actions.length)];
  const table = tables[Math.floor(Math.random() * tables.length)];
  const user = usernames[Math.floor(Math.random() * usernames.length)];
  
  // Génère une date aléatoire sur les 30 derniers jours
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * 30));
  date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

  // Simulation de données JSON selon l'action
  let old_data = null;
  let new_data = null;

  if (action === "INSERT") {
    new_data = { id: index + 1, code: `C-${id}`, status: "active", created_at: date.toISOString() };
  } else if (action === "UPDATE") {
    old_data = { price: 100 + index, updated: false };
    new_data = { price: 120 + index, updated: true };
  } else if (action === "DELETE") {
    old_data = { id: index + 1, reason: "obsolete", archived: true };
  }

  return {
    id,
    action,
    table_name: table,
    row_id: String(Math.floor(Math.random() * 500)),
    username: user,
    dateheure: date.toISOString(),
    old_data,
    new_data
  };
});