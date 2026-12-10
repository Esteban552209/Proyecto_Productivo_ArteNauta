import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Swal from "sweetalert2";
import Usuarios from "../src/components/paneles/ModulosAdmin/Usuarios";

jest.mock("sweetalert2", () => ({ __esModule: true, default: { fire: jest.fn() } }));

const usuarios = [
    {
        id_usuario: 1, nombre: "Ana", apellido: "Gómez", email: "ana@ejemplo.com",
        fecha_registro: "2026-01-10", estado_cuenta: true, roles: { id_rol: 2, nombre_rol: "Artista" },
    },
];

describe("Módulo Usuarios", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, "error").mockImplementation(() => {});
        global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => usuarios });
    });

    test("muestra los usuarios obtenidos de la API", async () => {
        render(<Usuarios />);
        expect(await screen.findByText("ana@ejemplo.com")).toBeInTheDocument();
        expect(screen.getByText("Activo")).toBeInTheDocument();
        expect(screen.getByText("Artista")).toBeInTheDocument();
    });

    test("envía el texto de búsqueda a la API", async () => {
        render(<Usuarios />);
        fireEvent.change(screen.getByPlaceholderText(/Buscar nombre/), { target: { value: "ana" } });
        await waitFor(() =>
            expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("buscar=ana"), expect.anything()),
        );
        await screen.findByText("ana@ejemplo.com");
    });

    test("filtra por rol desde el modal", async () => {
        render(<Usuarios />);
        await screen.findByText("ana@ejemplo.com");
        fireEvent.click(screen.getByText("Filtros"));
        fireEvent.change(screen.getByDisplayValue("Todos los roles"), { target: { value: "2" } });
        await waitFor(() =>
            expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("rol=2"), expect.anything()),
        );
    });

    test("muestra una alerta si la API falla", async () => {
        global.fetch.mockResolvedValue({ ok: false, status: 500 });
        render(<Usuarios />);
        await waitFor(() =>
            expect(Swal.fire).toHaveBeenCalledWith("Error", "No se pudieron cargar los usuarios", "error"),
        );
    });
});
