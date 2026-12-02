import type { createClient } from '@/lib/supabase/client';

type SupabaseBrowserClient = ReturnType<typeof createClient>;

interface ProfileSkillRow {
  skills: { name: string } | { name: string }[] | null;
}

/**
 * Returns the skill names linked to a profile via the profile_skills join table.
 * Resolves to an empty array if the lookup fails.
 */
export async function fetchProfileSkillNames(
  supabase: SupabaseBrowserClient,
  profileId: string
): Promise<string[]> {
  const { data } = await supabase
    .from('profile_skills')
    .select('skills(name)')
    .eq('profile_id', profileId);

  return ((data ?? []) as ProfileSkillRow[])
    .flatMap((row) => (Array.isArray(row.skills) ? row.skills : row.skills ? [row.skills] : []))
    .map((skill) => skill.name)
    .filter(Boolean);
}
