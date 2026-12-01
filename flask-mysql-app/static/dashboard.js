const refreshButton = document.querySelector("#refresh-button");
const serviceStatus = document.querySelector("#service-status");
const databaseStatus = document.querySelector("#database-status");
const databaseDetail = document.querySelector("#database-detail");
const userCount = document.querySelector("#user-count");
const usersCaption = document.querySelector("#users-caption");
const usersTable = document.querySelector("#users-table");

function setStatus(element, status) {
  element.textContent = status;
  element.dataset.status = status.toLowerCase();
}

function showUsers(users) {
  userCount.textContent = users.length;
  usersCaption.textContent = `${users.length} ${users.length === 1 ? "record" : "records"}`;

  if (users.length === 0) {
    usersTable.innerHTML = '<tr><td class="empty-state" colspan="3">No users found yet.</td></tr>';
    return;
  }

  usersTable.replaceChildren(
    ...users.map((user) => {
      const row = document.createElement("tr");
      for (const value of [user.id, user.name, user.email]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    }),
  );
}

async function loadDashboard() {
  refreshButton.disabled = true;
  refreshButton.classList.add("is-loading");
  setStatus(serviceStatus, "Online");

  const [databaseResult, usersResult] = await Promise.allSettled([
    fetch("/db-test").then((response) => {
      if (!response.ok) throw new Error("Database unavailable");
      return response.json();
    }),
    fetch("/users").then((response) => {
      if (!response.ok) throw new Error("Could not load users");
      return response.json();
    }),
  ]);

  if (databaseResult.status === "fulfilled") {
    setStatus(databaseStatus, "Connected");
    databaseDetail.textContent = databaseResult.value.message;
  } else {
    setStatus(databaseStatus, "Offline");
    databaseDetail.textContent = "Check your database configuration";
  }

  if (usersResult.status === "fulfilled") {
    showUsers(usersResult.value.users);
  } else {
    userCount.textContent = "--";
    usersCaption.textContent = "Unable to load records";
    usersTable.innerHTML = '<tr><td class="empty-state" colspan="3">Could not load users. Check the database connection and try again.</td></tr>';
  }

  refreshButton.disabled = false;
  refreshButton.classList.remove("is-loading");
}

refreshButton.addEventListener("click", loadDashboard);
loadDashboard();
