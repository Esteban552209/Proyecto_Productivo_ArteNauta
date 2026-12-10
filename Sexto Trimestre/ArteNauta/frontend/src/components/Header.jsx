import { lazy, Suspense, useState } from "react";
import logoArtenauta from "../assets/logoArtenauta.png";

const InicioSesionModal = lazy(() => import("../components/InicioSesionModal"));
const RegistroModal = lazy(() => import("../components/RegistroModal"));

function Header({ setPagina, setVista }) {
    const [showLogin, setShowLogin] = useState(false);
    const [showRegistro, setShowRegistro] = useState(false);
    const [loginMontado, setLoginMontado] = useState(false);
    const [registroMontado, setRegistroMontado] = useState(false);

    const abrirLogin = () => {
        setLoginMontado(true);
        setShowLogin(true);
    };

    const abrirRegistro = () => {
        setRegistroMontado(true);
        setShowRegistro(true);
    };

    const cambiarRegistroALogin = () => {
        setShowRegistro(false);
        setLoginMontado(true);
        setShowLogin(true);
    };

    const cambiarLoginARegistro = () => {
        setShowLogin(false);
        setRegistroMontado(true);
        setShowRegistro(true);
    };

    return (
        <header className="bg-gradient-to-r from-cyan-900 to-cyan-400 text-white p-4 flex flex-wrap justify-between items-center gap-4 relative">
            <div>
                <img
                    src={logoArtenauta}
                    alt="Logo ArteNauta"
                    width={80}
                    height={80}
                    fetchPriority="high"
                    decoding="async"
                    className="h-20 w-auto"
                />
            </div>
            <nav aria-label="Navegación principal">
                <ul className="flex flex-wrap items-center gap-2 list-none m-0 p-0">
                    <li>
                        <button
                            onClick={() => setPagina("home")}
                            className="bg-cyan-600 box-border p-2 rounded hover:bg-cyan-900 transition-colors duration-300 cursor-pointer"
                        >
                            Inicio
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => setPagina("contacto")}
                            className="bg-cyan-600 box-border p-2 rounded hover:bg-cyan-900 transition-colors duration-300 cursor-pointer"
                        >
                            Contáctanos
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={abrirRegistro}
                            className="bg-cyan-600 box-border p-2 rounded hover:bg-cyan-900 transition-colors duration-300 cursor-pointer"
                        >
                            Regístrate
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={abrirLogin}
                            className="bg-cyan-600 box-border p-2 rounded hover:bg-cyan-900 transition-colors duration-300 cursor-pointer"
                        >
                            Iniciar Sesión
                        </button>
                    </li>
                </ul>
            </nav>

            {loginMontado && (
                <Suspense fallback={null}>
                    <InicioSesionModal
                        isOpen={showLogin}
                        onClose={() => setShowLogin(false)}
                        setVista={setVista}
                        alCambiarAModalRegistro={cambiarLoginARegistro}
                    />
                </Suspense>
            )}

            {registroMontado && (
                <Suspense fallback={null}>
                    <RegistroModal
                        isOpen={showRegistro}
                        onClose={() => setShowRegistro(false)}
                        alCambiarAModalLogin={cambiarRegistroALogin}
                    />
                </Suspense>
            )}
        </header>
    );
}

export default Header;
