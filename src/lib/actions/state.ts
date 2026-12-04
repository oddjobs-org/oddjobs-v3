export type FormState = {
  error?: string;
  success?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type AuthState = {
  error?: string;
  message?: string;
};
