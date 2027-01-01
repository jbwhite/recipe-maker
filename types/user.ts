// A user as the app sees it. The password hash never leaves lib/users.ts.
export type User = {
    id: number;
    email: string;
}
