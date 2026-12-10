import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import Swal from "sweetalert2";
import Comentarios from "../src/components/paneles/ModulosAdmin/Comentarios";

jest.mock("sweetalert2", () => ({ __esModule: true, default: { fire: jest.fn() } }));

const comentarios = [
    { id_comentario: 1, texto_comentario: "Excelente obra", usuarios: { nombre: "Ana" }, publicaciones: { titulo: "Atardecer" } },
    { id_comentario: 2, texto_comentario: "Buen trazo", usuarios: { nombre: "Luis" }, publicaciones: { titulo: "Retrato" } },
];

describe("Módulo Comentarios", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, "error").mockImplementation(() => {});
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => comentarios });
    });

    test("muestra los comentarios obtenidos de la API", async () => {
        render(<Comentarios />);
        expect(await screen.findByText(/Excelente obra/)).toBeInTheDocument();
        expect(screen.getByText(/Buen trazo/)).toBeInTheDocument();
    });

    test("filtra los comentarios por usuario", async () => {
        render(<Comentarios />);
        await screen.findByText("Ana");
        fireEvent.change(screen.getByPlaceholderText(/Buscar por usuario/), { target: { value: "luis" } });
        expect(screen.queryByText("Ana")).not.toBeInTheDocument();
        expect(screen.getByText("Luis")).toBeInTheDocument();
    });

    test("elimina un comentario cuando se confirma", async () => {
        Swal.fire.mockResolvedValue({ isConfirmed: true });
        render(<Comentarios />);
        await screen.findByText("Ana");
        fireEvent.click(screen.getAllByText("Eliminar")[0]);
        await waitFor(() => expect(screen.queryByText("Ana")).not.toBeInTheDocument());
        expect(global.fetch).toHaveBeenCalledWith(
            expect.stringContaining("/comentarios/1"),
            expect.objectContaining({ method: "DELETE" }),
        );
    });
});
