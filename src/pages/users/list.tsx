import { UsersAccessGuard } from "@features/portal/users/UsersAccessGuard";
import DataTable from "@components/table";
import { ActionButton, ColumnTable } from "@components/table/types";
import { columnsUsers } from "@features/portal/users/columns";


export default function UsersListPage() {
  return (
    <UsersAccessGuard>
      <DataTable
        resource={"users"}
        columns={columnsUsers}
        actionColumns={[
          ActionButton.Create,
          ActionButton.Delete,
          ActionButton.Edit,
        ]}
      />
    </UsersAccessGuard>
  );
}
