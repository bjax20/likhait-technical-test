require 'rails_helper'

RSpec.describe "Api::Categories", type: :request do
  describe "GET /api/categories" do
    let!(:food) { Category.create!(name: "Food") }
    let!(:transport) { Category.create!(name: "Transport") }
    let!(:supplies) { Category.create!(name: "Supplies") }

    it "returns all categories" do
      get "/api/categories"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
      expect(json.map { |c| c["name"] }).to include("Food", "Transport", "Supplies")
    end

    it "returns categories in alphabetical order" do
      get "/api/categories"

      json = JSON.parse(response.body)
      expect(json.map { |c| c["name"] }).to eq([ "Food", "Supplies", "Transport" ])
    end
  end
  describe "POST /api/categories" do
    it "creates a new category" do
      expect {
        post "/api/categories", params: {
          category: { name: "Utilities" }
        }
      }.to change(Category, :count).by(1)
  
      expect(response).to have_http_status(:created)
  
      json = JSON.parse(response.body)
      expect(json["name"]).to eq("Utilities")
    end
  
    it "does not create category with blank name" do
      post "/api/categories", params: {
        category: { name: "" }
      }
  
      expect(response).to have_http_status(:unprocessable_entity)
  
      json = JSON.parse(response.body)
      expect(json["errors"]).to be_present
    end
  
    it "does not create duplicate category names" do
      Category.create!(name: "Food")
  
      post "/api/categories", params: {
        category: { name: "Food" }
      }
  
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

end
