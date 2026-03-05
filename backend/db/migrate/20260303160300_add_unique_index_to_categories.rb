class AddUniqueIndexToCategories < ActiveRecord::Migration[7.2]
  def change
    remove_index :categories, :name
    add_index :categories, :name, unique: true
  end
end
