function exportBackup() {
    const backup = {
        application: "BOSS PLANNER",
        version: 1,
        exportedAt: new Date().toISOString(),
        tasks: tasks
    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
        "BOSS-PLANNER-" +
        dateKey(new Date()) +
        ".json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 30000);
}

function importBackup(file) {
    if (!file) return;

    if (file.size > 5000000) {
        alert("Plik jest zbyt duży.");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const backup = JSON.parse(reader.result);

            if (
                backup.application !== "BOSS PLANNER" ||
                backup.version !== 1 ||
                !backup.tasks ||
                typeof backup.tasks !== "object" ||
                Array.isArray(backup.tasks)
            ) {
                throw new Error("Nieprawidłowy plik");
            }

            const validated = {};

            for (const [key, entries] of Object.entries(backup.tasks)) {
                if (
                    !/^\d{4}-\d{2}-\d{2}$/.test(key) ||
                    dateKey(parseDate(key)) !== key ||
                    !Array.isArray(entries)
                ) {
                    throw new Error("Nieprawidłowa data");
                }

                validated[key] = entries.map(task => {
                    if (
                        !task ||
                        typeof task.text !== "string" ||
                        !["blue", "orange", "red"].includes(task.priority) ||
                        typeof task.done !== "boolean"
                    ) {
                        throw new Error("Nieprawidłowa notatka");
                    }

                    return {
                        text: task.text,
                        priority: task.priority,
                        done: task.done
                    };
                });
            }

            if (!confirm(
                "Przywrócenie kopii zastąpi wszystkie obecne notatki. Kontynuować?"
            )) return;

            localStorage.setItem(
                "bossPlannerTasks",
                JSON.stringify(validated)
            );

            tasks = validated;
            render();

            alert("Kopia zapasowa została przywrócona.");

        } catch {
            alert("Nie udało się przywrócić kopii zapasowej.");
        }
    };

    reader.onerror = () => {
        alert("Nie udało się odczytać pliku.");
    };

    reader.readAsText(file);
}
