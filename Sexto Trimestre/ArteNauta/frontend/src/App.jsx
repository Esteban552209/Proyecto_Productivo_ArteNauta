import { lazy, Suspense, useState, useEffect } from "react";
import Categorias from "./components/Categorias";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";

const Contacto = lazy(() => import("./components/Contacto"));
const PanelAdmin = lazy(() => import("./components/paneles/PanelAdmin"));
const PanelArtista = lazy(() => import("./components/paneles/PanelArtista"));
const PanelUsuario = lazy(() => import("./components/paneles/PanelUsuario"));
const RestablecerClave = lazy(() => import("./components/RestablecerClave"));

function App() {
    const isRestablecer = window.location.pathname === "/restablecer-clave";
    const [pagina, setPagina] = useState("home");
    const [vista, setVista] = useState(() => {
        const usuarioGuardado = localStorage.getItem("usuario");
        const token = localStorage.getItem("token");
        if (!usuarioGuardado || !token) return null;
        try {
            const usuario = JSON.parse(usuarioGuardado);
            return usuario.id_rol; // Retorna 1, 2 o 3
        } catch (error) {
            console.log(error);
            return null;
        }
    });

    const cerrarSesionForzada = async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");

        setVista(null);

        const { default: Swal } = await import("sweetalert2");
        Swal.fire({
            icon: "warning",
            title: "Sesión Expirada",
            text: "Tu tiempo de sesión ha terminado por seguridad.",
            confirmButtonColor: "#0891b2",
        }).then(() => {
            window.location.reload();
        });
    };

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));

                const tiempoExpiracion = payload.exp * 1000;
                const tiempoRestante = tiempoExpiracion - Date.now();

                if (tiempoRestante <= 0) {
                    setTimeout(() => cerrarSesionForzada(), 0);
                } else {
                    const temporizador = setTimeout(() => {
                        cerrarSesionForzada();
                    }, tiempoRestante);

                    return () => clearTimeout(temporizador);
                }
            } catch (error) {
                console.error("Error al decodificar el token", error);
                setTimeout(() => cerrarSesionForzada(), 0);
            }
        }
    }, [vista]);

    useEffect(() => {
        const usuarioGuardado = localStorage.getItem("usuario");
        if (!usuarioGuardado) return;

        let usuario;
        try {
            usuario = JSON.parse(usuarioGuardado);
        } catch {
            return;
        }
        if (!usuario?.id_usuario) return;

        let activo = true;
        let canal;
        let supabaseRef;

        import("./lib/supabase").then(({ supabase }) => {
            if (!activo) return;
            supabaseRef = supabase;
            canal = supabase
                .channel(`rol-usuario-${usuario.id_usuario}`)
                .on(
                    "postgres_changes",
                    {
                        event: "UPDATE",
                        schema: "public",
                        table: "usuarios",
                        filter: `id_usuario=eq.${usuario.id_usuario}`,
                    },
                    (payload) => {
                        const nuevoRol = payload.new?.id_rol;
                        if (nuevoRol && nuevoRol !== usuario.id_rol) {
                            const actualizado = { ...usuario, id_rol: nuevoRol };
                            localStorage.setItem("usuario", JSON.stringify(actualizado));
                            setVista(nuevoRol);
                        }
                    },
                )
                .subscribe();
        });

        return () => {
            activo = false;
            if (canal && supabaseRef) {
                supabaseRef.removeChannel(canal);
            }
        };
    }, []);

    if (isRestablecer) {
        return (
            <Suspense fallback={<div className="min-h-screen bg-cyan-950" />}>
                <RestablecerClave />
            </Suspense>
        );
    }

    if (vista === 3) {
        return (
            <Suspense fallback={<div className="min-h-screen bg-cyan-50" />}>
                <PanelAdmin setVista={setVista} />
            </Suspense>
        );
    }
    if (vista === 2) {
        return (
            <Suspense fallback={<div className="min-h-screen bg-cyan-50" />}>
                <PanelArtista setVista={setVista} />
            </Suspense>
        );
    }
    if (vista === 1) {
        return (
            <Suspense fallback={<div className="min-h-screen bg-cyan-50" />}>
                <PanelUsuario setVista={setVista} />
            </Suspense>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            <Header setPagina={setPagina} setVista={setVista} />
            <Hero pagina={pagina} />
            <main className="flex-1">
                {pagina === "home" && <Categorias />}
                {pagina === "contacto" && (
                    <Suspense fallback={<div className="py-12 text-center text-cyan-700">Cargando...</div>}>
                        <Contacto />
                    </Suspense>
                )}
            </main>
            <Footer />
        </div>
    );
}

export default App;
