import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Swal from "sweetalert2";
import Categorias from "../src/components/paneles/ModulosAdmin/Categorias";

jest.mock("sweetalert2", () => ({ __esModule: true, default: { fire: jest.fn() } }));

const categorias = [{ id_categoria: 1, nombre_categoria: "Pintura", descripcion: "Obras al óleo" }];

describe("Módulo Categorías", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, "error").mockImplementation(() => {});
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => categorias });
    });

    test("muestra las categorías obtenidas de la API", async () => {
        render(<Categorias />);
        expect(await screen.findByText("Pintura")).toBeInTheDocument();
        expect(screen.getByText("Obras al óleo")).toBeInTheDocument();
    });

    test("envía el texto de búsqueda a la API", async () => {
        render(<Categorias />);
        fireEvent.change(screen.getByPlaceholderText("Buscar categoría..."), { target: { value: "pin" } });
        await waitFor(() =>
            expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("?buscar=pin"), expect.anything()),
        );
    });

    test("abre el modal para crear una categoría", async () => {
        render(<Categorias />);
        fireEvent.click(screen.getByText("+ Añadir Categoría"));
        expect(screen.getByText("Nueva Categoría")).toBeInTheDocument();
        await screen.findByText("Pintura");
    });

    test("muestra una alerta si la API falla", async () => {
        global.fetch.mockResolvedValue({ ok: false });
        render(<Categorias />);
        await waitFor(() =>
            expect(Swal.fire).toHaveBeenCalledWith(
                expect.objectContaining({ text: "No se pudieron cargar las categorías" }),
            ),
        );
    });
});
