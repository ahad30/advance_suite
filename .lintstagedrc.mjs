//? Windows cmd caps a command line at 8191 characters, so files are passed in batches
const BATCH = 15;

const batched = (command) => (files) => {
	const commands = [];
	for (let i = 0; i < files.length; i += BATCH) {
		commands.push(
			`${command} ${files
				.slice(i, i + BATCH)
				.map((f) => `"${f}"`)
				.join(" ")}`,
		);
	}
	return commands;
};

export default {
	"*.{js,jsx,mjs,cjs,ts,mts,json,css,html,md,yml,yaml}": batched("prettier --write"),
	"server/**/*.{ts,mts}": batched("npm --prefix server exec -- eslint --max-warnings 0"),
	//? ESLint 9 otherwise looks for its config in the root, not in client/
	"client/**/*.{js,jsx}": batched("npm --prefix client exec -- eslint --flag v10_config_lookup_from_file --max-warnings 0"),
};
