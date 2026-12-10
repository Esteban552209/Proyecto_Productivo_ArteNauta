import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import VistaUsuario from "../src/components/paneles/ModulosAdmin/VistaUsuario";

jest.mock("sweetalert2", () => ({ __esModule: true, default: { fire: jest.fn() } }));

jest.mock("../src/components/PublicacionesCom", () => ({
    __esModule: true,
    default: ({ item }) => <div>{item.titulo}</div>,
}));

describe("Módulo Vista de Usuario", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.setItem("usuario", JSON.stringify({ nombre: "Johan" }));
        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => [{ id_publicacion: 1, titulo: "Atardecer" }],
        });
    });

    test("muestra el muro y el nombre del administrador", async () => {
        render(<VistaUsuario />);
        expect(await screen.findByText("Atardecer")).toBeInTheDocument();
        expect(screen.getByText(/Admin: Johan/)).toBeInTheDocument();
    });

    test("muestra un mensaje cuando no hay publicaciones", async () => {
        global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => [] });
        render(<VistaUsuario />);
        expect(await screen.findByText(/No se encontraron obras/)).toBeInTheDocument();
    });

    test("aplica el filtro de popularidad", async () => {
        render(<VistaUsuario />);
        await screen.findByText("Atardecer");
        fireEvent.click(screen.getByText("Filtros"));
        fireEvent.change(screen.getByDisplayValue(/Por defecto/), { target: { value: "desc" } });
        await waitFor(() =>
            expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("ordenLikes=desc"), expect.anything()),
        );
        await screen.findByText("Atardecer");
    });
});