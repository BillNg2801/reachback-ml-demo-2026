/** Inference for the exported sklearn forest. No network calls or persisted inputs. */
export function encodeDeal(model, deal) {
  const encoded = new Float32Array(model.encoded_features);
  for (const field of model.fields) {
    if (!Object.hasOwn(deal, field.name) || typeof deal[field.name] !== 'string') {
      throw new Error(`Choose a value for ${field.name}.`);
    }
    const index = Object.hasOwn(field.mapping, deal[field.name])
      ? field.mapping[deal[field.name]] : field.unknown_index;
    if (index !== null) encoded[index] = 1;
  }
  return encoded;
}

export function predictDeal(model, deal) {
  const encoded = encodeDeal(model, deal);
  let score = 0;
  for (const tree of model.trees) {
    let node = 0;
    while (tree.left[node] !== -1) {
      node = encoded[tree.feature[node]] <= tree.threshold[node] ? tree.left[node] : tree.right[node];
    }
    score += tree.won[node];
  }
  score /= model.trees.length;
  // sklearn argmax resolves exactly equal class probabilities to class 0 (Lost).
  return {score, label: score > model.threshold ? 'Won' : 'Lost'};
}
