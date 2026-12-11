//! Stops anything destructive (API test setup, db:reset) from ever dropping tables in a real database.
export function assertTestTarget({ host, database }: { host?: string; database?: string }): void {
	if (!database || !database.endsWith("_test")) {
		throw new Error(
			`Test guard: this wipes its database, and DB_NAME "${database}" does not end in _test. The API tests run in CI; locally use npm run test:unit.`,
		);
	}
	assertLocalHost(host);
}

export function assertLocalHost(host?: string): void {
	const allowed = [
		"localhost",
		"127.0.0.1",
		...(process.env.TEST_DB_HOST_ALLOW || "")
			.split(",")
			.map((h) => h.trim())
			.filter(Boolean),
	];
	if (!host || !allowed.includes(host)) {
		throw new Error(`Test guard: host "${host}" is not allowed (localhost, 127.0.0.1 or TEST_DB_HOST_ALLOW)`);
	}
}
