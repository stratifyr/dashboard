export type FormState =
  | {
      success?: boolean;
      message?: string;
      redirect?: string;
    }
  | undefined;
