import configs from "@configs/config";
import { logger } from "@libs/logger";
import fs from "fs/promises";
import path from "path";

/**
 * Where product, fabric and journal images live. Paths passed in and returned are relative ("uploads/products/x.webp"),
 * so a Cloudinary or S3 driver can replace the local one without touching stored rows.
 */
export interface StorageDriver {
	save(content: Buffer | string, relativePath: string): Promise<string>;
	remove(relativePath: string | null | undefined): Promise<void>;
	exists(relativePath: string): Promise<boolean>;
	url(relativePath: string): string;
}

const cleanRelative = (p: string) => p.replace(/\\/g, "/").replace(/^\/+/, "");

//! resolves inside public/ only, so a stored path like "../../.env" can never be read, written or deleted
const resolvePublic = (relativePath: string): string | null => {
	const root = path.resolve(configs.PUBLIC_DIR);
	const full = path.resolve(root, cleanRelative(relativePath));
	return full.startsWith(root + path.sep) ? full : null;
};

export class LocalStorageDriver implements StorageDriver {
	async save(content: Buffer | string, relativePath: string): Promise<string> {
		const relative = cleanRelative(relativePath);
		const full = resolvePublic(relative);
		if (!full) throw new Error(`Refusing to write outside public/: ${relativePath}`);
		await fs.mkdir(path.dirname(full), { recursive: true });
		await fs.writeFile(full, content);
		return relative;
	}

	async remove(relativePath: string | null | undefined): Promise<void> {
		if (!relativePath) return;
		const full = resolvePublic(relativePath);
		if (!full) return;
		try {
			await fs.unlink(full);
		} catch (err) {
			if ((err as NodeJS.ErrnoException).code !== "ENOENT") logger.warn({ err, relativePath }, "could not delete file");
		}
	}

	async exists(relativePath: string): Promise<boolean> {
		const full = resolvePublic(relativePath);
		if (!full) return false;
		return fs.access(full).then(
			() => true,
			() => false,
		);
	}

	url(relativePath: string): string {
		return `${configs.APP_URL}/${cleanRelative(relativePath)}`;
	}
}

export const storage: StorageDriver = new LocalStorageDriver();
