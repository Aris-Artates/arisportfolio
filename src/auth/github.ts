import type { GithubProfile } from "better-auth/social-providers";
import { z } from "zod";

const profileSchema = z.object({
  id: z.number(),
  login: z.string(),
  name: z.string().nullable(),
});

/** Returns null for any other account, which stops sign-in before anything is stored. */
export async function readAllowedProfile(accessToken: string | undefined, allowedId: string) {
  const response = await fetch("https://api.github.com/user", {
    headers: { authorization: `Bearer ${accessToken}`, "user-agent": "profile-site" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;

  const profile = profileSchema.parse(await response.json());
  // IDs never change. Usernames can be renamed and claimed by someone else.
  if (String(profile.id) !== allowedId) return null;

  return {
    user: {
      name: profile.name ?? profile.login,
      email: `${profile.id}@users.noreply.github.com`,
      emailVerified: true,
    },
    data: { ...profile, id: String(profile.id) } as GithubProfile,
  };
}
