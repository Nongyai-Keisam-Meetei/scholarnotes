import { createServerFn } from '@tanstack/react-start';

import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

import { studyGuideInputSchema } from './study-guide';
import { createStudyGuide } from './study-guide.server';

/** Signed-in students only: each call uses the app's AI credits. */
export const generateStudyGuide = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => studyGuideInputSchema.parse(data))
  .handler(async ({ data }) => createStudyGuide(data));
