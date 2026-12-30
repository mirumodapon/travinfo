import { z } from 'zod';

z.config(z.locales.zhTW());
z.config({
  customError: (issue) => (issue.code === 'invalid_type' && issue.input === undefined ? '必填' : undefined),
});

export function describeIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.join('.');
    return path ? `${path}：${issue.message}` : issue.message;
  });
}
