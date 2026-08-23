import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { buildVariableMap, type ResumeVariable } from '../utils/resumeVariables';

export function useResumeVariables(): { variables: Record<string, string>; variableList: ResumeVariable[] } {
  const resume = useSelector((state: RootState) => state.resume.data);
  const variables = buildVariableMap(resume);
  const variableList: ResumeVariable[] = [
    {
      key: 'totalYears',
      token: '{{totalYears}}',
      label: 'Total Experience',
      description: 'Completed years across all roles, excluding career gaps',
      value: variables.totalYears,
    },
  ];

  return { variables, variableList };
}