export interface DataProblem {
  readonly file: string;
  readonly message: string;
}

export class DataError extends Error {
  readonly problems: readonly DataProblem[];

  constructor(problems: readonly DataProblem[]) {
    super(formatProblems(problems));
    this.name = 'DataError';
    this.problems = problems;
  }
}

function formatProblems(problems: readonly DataProblem[]): string {
  const lines = problems.map((problem) => `  ${problem.file}: ${problem.message}`);
  return `資料有 ${problems.length} 個問題：\n${lines.join('\n')}`;
}
