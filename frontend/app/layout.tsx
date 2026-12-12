import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
    title: "Campus Lost & Found",
    description: "Report and claim lost and found items on campus",
};

export default function RootLayout({children}: {children: React.ReactNode;}){
    return(
        <html lang="en">
            <body>
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}
