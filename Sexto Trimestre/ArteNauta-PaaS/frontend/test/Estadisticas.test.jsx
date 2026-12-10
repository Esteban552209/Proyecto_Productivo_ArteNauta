import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Swal from "sweetalert2";
import Estadisticas from "../src/components/paneles/ModulosAdmin/Estadisticas";

jest.mock("sweetalert2", () => ({
    fire: jest.fn(),
}));

describe("Pruebas unitarias - Componente Estadisticas (Frontend)", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.setItem("token", "token_jwt_prueba_frontend");
        global.fetch = jest.fn();
    });

    afterEach(() => {
        localStorage.clear();
    });

    test("Muestra el mensaje de carga inicialmente mientras se sincronizan las métricas", () => {
        global.fetch.mockImplementation(() => new Promise(() => {}));

        render(<Estadisticas />);

        expect(
            screen.getByText(/Sincronizando métricas en tiempo real.../i),
        ).toBeInTheDocument();
    });

    test("Renderiza las 4 tarjetas con los contadores obtenidos desde la API", async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({
                totalUsuarios: 45,
                totalArtistas: 18,
                totalPublicaciones: 120,
                totalComentarios: 340,
            }),
        });

        render(<Estadisticas />);

        expect(
            await screen.findByText("Usuarios en total"),
        ).toBeInTheDocument();
        expect(screen.getByText("45")).toBeInTheDocument();

        expect(screen.getByText("Artistas verificados")).toBeInTheDocument();
        expect(screen.getByText("18")).toBeInTheDocument();

        expect(screen.getByText("Obras publicadas")).toBeInTheDocument();
        expect(screen.getByText("120")).toBeInTheDocument();

        expect(screen.getByText("Comentarios")).toBeInTheDocument();
        expect(screen.getByText("340")).toBeInTheDocument();

        expect(global.fetch).toHaveBeenCalledWith(
            "http://localhost:3000/dashboard/estadisticas",
            expect.objectContaining({
                method: "GET",
                headers: expect.objectContaining({
                    Authorization: "Bearer token_jwt_prueba_frontend",
                }),
            }),
        );
    });

    test("Muestra alerta de SweetAlert2 cuando el servidor responde con error (500)", async () => {
        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
        });

        render(<Estadisticas />);

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(
                "Error",
                "No se pudieron sincronizar los contadores en tiempo real",
                "error",
            );
        });

        consoleSpy.mockRestore();
    });
});
