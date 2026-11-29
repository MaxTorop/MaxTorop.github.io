# Removes site-only fields (preview, selected, code, ...) from the BibTeX
# shown under each paper, so what people copy is a clean citation.
# The list of fields lives in _config.yml under `filtered_bibtex_keywords`.
module Jekyll
  module HideCustomBibtex
    def hide_custom_bibtex(input)
      keywords = @context.registers[:site].config["filtered_bibtex_keywords"] || []
      keywords.reduce(input.to_s) do |bib, key|
        bib.gsub(/^\s*#{Regexp.escape(key)}\s*=.*\n/i, "")
      end
    end
  end
end

Liquid::Template.register_filter(Jekyll::HideCustomBibtex)
