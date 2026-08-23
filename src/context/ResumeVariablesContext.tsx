import { createContext, useContext, type ReactNode } from 'react';
import { resolveHtml, resolveRichHtml } from '../utils/resumeVariables';

const ResumeVariablesContext = createContext<Record<string, string>>({});

export function ResumeVariablesProvider({ variables, children }: { variables: Record<string, string>; children: ReactNode }) {
  return <ResumeVariablesContext.Provider value={variables}>{children}</ResumeVariablesContext.Provider>;
}

export function useResolvedResumeText(value: string, rich = false): string {
  const variables = useContext(ResumeVariablesContext);
  return rich ? resolveRichHtml(value, variables) : resolveHtml(value, variables);
}