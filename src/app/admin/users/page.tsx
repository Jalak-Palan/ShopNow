import { connectToDatabase } from "@/lib/db";
import Order from "@/models/order";
import User from "@/models/user";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Users – ShopNow",
};

export default async function AdminUsersPage() {
  await connectToDatabase();

  const [users, orderCounts] = await Promise.all([
    User.findAll(),
    Order.aggregate([
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of orderCounts) {
    countMap.set(String(row._id), Number(row.count) || 0);
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Users</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            {users.length} registered accounts
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Joined Date</th>
              <th>Orders</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: { _id: unknown; name: string; email: string; role: string; createdAt?: Date }) => {
              const idStr = String(u._id);
              const orders = countMap.get(idStr) || 0;
              return (
                <tr key={idStr}>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor:
                          u.role === "ADMIN" ? "#dbeafe" : "#f3f4f6",
                        color: u.role === "ADMIN" ? "#1e40af" : "#374151",
                        borderColor:
                          u.role === "ADMIN" ? "#93c5fd" : "#d1d5db",
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>{orders}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
