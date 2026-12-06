package com.brincadeiras.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GerarAtividadeRequest {

    @NotBlank(message = "Faixa etária é obrigatória")
    @Pattern(regexp = "\\d{1,2}-\\d{1,2}", message = "Formato deve ser 'X-Y'")
    private String faixaEtaria;

    @Size(max = 300, message = "Descrição deve ter no máximo 300 caracteres")
    private String descricaoUsuario;
}
