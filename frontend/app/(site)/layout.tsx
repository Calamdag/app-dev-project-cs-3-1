import NavBar from "../components/layout/NavBar";
import footer from "../components/layout/footer";

export default function SiteLayout({children}: {children: React.ReactNode}){
    return(
        <div>
            <NavBar />
            <main>
                {children}
            </main>
        </div>
    )
}